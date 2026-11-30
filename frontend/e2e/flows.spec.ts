import { expect, test, type Page, type Route } from "@playwright/test";

const organizer = {
  id: 2,
  firstName: "Olga",
  lastName: "Organizadora",
  email: "organizer@icesi.edu.co",
  role: "ORGANIZADOR",
};
const student = {
  id: 3,
  firstName: "Esteban",
  lastName: "Estudiante",
  email: "student@icesi.edu.co",
  role: "ESTUDIANTE",
};

async function fulfill(route: Route, body: unknown, status = 200) {
  await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
}

async function mockAuth(page: Page, user = student) {
  await page.route("**/api/auth/login", async (route) => {
    await fulfill(route, { message: "Login correcto", user, accessToken: "test-token" });
  });
  await page.route("**/api/auth/profile", async (route) => {
    await fulfill(route, { message: "Perfil", user });
  });
}

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo institucional").fill(email);
  await page.getByLabel("Contraseña").fill("password-segura");
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
}

function dateOffset(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

test("F1: el organizador crea una actividad y la interfaz envía sus datos al API", async ({ page }) => {
  await mockAuth(page, organizer);
  let createdPayload: Record<string, unknown> | undefined;

  await page.route("**/api/activity-types", (route) => fulfill(route, []));
  await page.route("**/api/locations", (route) => fulfill(route, []));
  await page.route("**/api/activities", async (route) => {
    if (route.request().method() === "POST") {
      createdPayload = route.request().postDataJSON();
      await fulfill(route, {
        id: 22,
        name: "Jornada de prueba",
        description: "Actividad creada desde la prueba E2E.",
        date: dateOffset(14),
        startTime: "10:00",
        endTime: "11:00",
        capacity: 20,
        status: "ACTIVE",
        registrationDeadline: `${dateOffset(7)}T14:00:00.000Z`,
        isCertifiable: false,
        minAttendancePercentage: 80,
        imageUrl: null,
        activityType: null,
        location: null,
        organizer: { ...organizer, status: "ACTIVE" },
        createdAt: new Date().toISOString(),
        enrolledCount: 0,
      }, 201);
      return;
    }
    await fulfill(route, []);
  });
  await page.route("**/api/activities/22", (route) => fulfill(route, {
    id: 22, name: "Jornada de prueba", description: "Actividad creada desde la prueba E2E.",
    date: dateOffset(14), startTime: "10:00", endTime: "11:00", capacity: 20,
    status: "ACTIVE", registrationDeadline: `${dateOffset(7)}T14:00:00.000Z`,
    isCertifiable: false, minAttendancePercentage: 80, imageUrl: null,
    activityType: null, location: null, organizer: { ...organizer, status: "ACTIVE" },
    createdAt: new Date().toISOString(), enrolledCount: 0,
  }));
  await page.route("**/api/activities/22/sessions", (route) => fulfill(route, []));
  await page.route("**/api/activities/22/enrollments", (route) => fulfill(route, { activityId: 22, activityName: "Jornada de prueba", totalEnrolled: 0, capacity: 20, enrollments: [] }));

  await login(page, organizer.email);
  await page.goto("/organizer/activities/new");
  await page.getByLabel("Nombre").fill("Jornada de prueba");
  await page.getByLabel("Descripción").fill("Actividad creada desde la prueba E2E.");
  await page.getByLabel("Cupos máximos").fill("20");
  await page.getByLabel("Fecha de la actividad").fill(dateOffset(14));
  await page.getByLabel("Hora inicio").fill("10:00");
  await page.getByLabel("Hora fin").fill("11:00");
  await page.getByLabel("Fecha límite de inscripción").fill(`${dateOffset(7)}T09:00`);
  await page.getByRole("button", { name: "Crear actividad" }).click();

  await expect(page).toHaveURL(/\/organizer\/activities\/22$/);
  expect(createdPayload).toMatchObject({
    name: "Jornada de prueba",
    capacity: 20,
    sessions: [{ sessionDate: dateOffset(14), startTime: "10:00", endTime: "11:00" }],
  });
});

test("F1: el estudiante se inscribe desde el detalle de una actividad", async ({ page }) => {
  await mockAuth(page);
  const futureDate = dateOffset(14);
  let enrollmentRequested = false;
  await page.route("**/api/activities/8", (route) => fulfill(route, {
    id: 8, name: "Actividad abierta", description: "Cupos disponibles", date: futureDate,
    startTime: "10:00", endTime: "11:00", capacity: 10, status: "ACTIVE",
    registrationDeadline: `${dateOffset(7)}T23:00:00.000Z`, isCertifiable: false,
    minAttendancePercentage: 80, imageUrl: null, activityType: null, location: null,
    organizer: { ...organizer, status: "ACTIVE" }, createdAt: new Date().toISOString(),
    enrolledCount: 0, availableSpots: 10,
  }));
  await page.route("**/api/activities/8/sessions", (route) => fulfill(route, []));
  await page.route("**/api/reviews/activity/8", (route) => fulfill(route, { average: 0, total: 0, items: [] }));
  await page.route("**/api/activities/my-enrollments", (route) => fulfill(route, []));
  await page.route("**/api/activities/8/enroll", async (route) => {
    enrollmentRequested = true;
    await fulfill(route, { message: "Inscripción realizada", enrollmentId: 14, activityId: 8, activityName: "Actividad abierta", enrollmentDate: new Date().toISOString() }, 201);
  });

  await login(page, student.email);
  await page.goto("/activities/8");
  await page.getByRole("button", { name: "Inscribirse" }).click();
  await expect(page.getByText("¡Inscripción realizada exitosamente!")).toBeVisible();
  expect(enrollmentRequested).toBe(true);
});

test("F2: el estudiante envía una reseña desde su historial", async ({ page }) => {
  await mockAuth(page);
  let reviewPayload: Record<string, unknown> | undefined;
  await page.route("**/api/history", (route) => fulfill(route, [{
    activityId: 7,
    name: "Taller de bienestar",
    date: "2026-11-20",
    attendance: "PRESENT",
    reviewed: false,
    myRating: null,
  }]));
  await page.route("**/api/activities/my-enrollments", (route) => fulfill(route, [{
    enrollmentId: 11,
    enrollmentDate: "2026-11-01",
    activity: { id: 7, name: "Taller de bienestar", date: "2026-11-20", startTime: "10:00", endTime: "11:00", status: "FINISHED", imageUrl: null, isCertifiable: false, category: "Bienestar", location: "Campus" },
  }]));
  await page.route("**/api/certificates", (route) => fulfill(route, []));
  await page.route("**/api/reviews", async (route) => {
    reviewPayload = route.request().postDataJSON();
    await fulfill(route, { id: 4, idUser: student.id, idActivity: 7, rating: 5, comment: "Muy buena actividad", date: "2026-11-30" }, 201);
  });

  await login(page, student.email);
  await page.goto("/history");
  await page.getByRole("button", { name: "Calificar actividad" }).click();
  await page.locator('button[aria-label="5 estrellas"]:not([disabled])').click();
  await page.getByLabel("Comentario (opcional)").fill("Muy buena actividad");
  await page.getByRole("button", { name: "Enviar" }).click();

  await expect(page.getByText("¡Gracias! Tu calificación quedó registrada.")).toBeVisible();
  expect(reviewPayload).toMatchObject({ activityId: 7, rating: 5, comment: "Muy buena actividad" });
});

test("F2: el organizador consulta las reseñas de su actividad", async ({ page }) => {
  await mockAuth(page, organizer);
  await page.route("**/api/activities/7", (route) => fulfill(route, {
    id: 7, name: "Taller de bienestar", description: "", date: "2026-11-20",
    startTime: "10:00", endTime: "11:00", capacity: 20, status: "FINISHED",
    registrationDeadline: "2026-11-19T23:00:00.000Z", isCertifiable: false,
    minAttendancePercentage: 80, imageUrl: null, activityType: null, location: null,
    organizer: { ...organizer, status: "ACTIVE" }, createdAt: "2026-11-01T00:00:00.000Z",
  }));
  await page.route("**/api/reviews/organizer/activity/7", (route) => fulfill(route, {
    average: 4.5, total: 2,
    items: [
      { id: 1, rating: 5, comment: "Muy buena actividad", date: "2026-11-22", author: "Esteban Estudiante" },
      { id: 2, rating: 4, comment: "Me gustó el taller", date: "2026-11-23", author: "Ana Participante" },
    ],
  }));

  await login(page, organizer.email);
  await page.goto("/organizer/activities/7/feedback");
  await expect(page.getByText("Muy buena actividad")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("4.5")).toBeVisible();
  await expect(page.getByText("2 reseñas")).toBeVisible();
});

test("F3: el organizador registra asistencia para el estudiante inscrito", async ({ page }) => {
  await mockAuth(page, organizer);
  const yesterday = dateOffset(-1);
  await page.route("**/api/activities/9", (route) => fulfill(route, {
    id: 9, name: "Actividad finalizada ayer", description: "", date: yesterday,
    startTime: "09:00", endTime: "10:00", capacity: 20, status: "ACTIVE",
    registrationDeadline: "2026-11-30T08:00:00.000Z", isCertifiable: true,
    minAttendancePercentage: 80, imageUrl: null, activityType: null, location: null,
    organizer: { id: organizer.id, firstName: organizer.firstName, lastName: organizer.lastName, email: organizer.email, status: "ACTIVE" },
    createdAt: "2026-11-01T00:00:00.000Z",
  }));
  await page.route("**/api/activities/9/sessions", (route) => fulfill(route, [{ id: 12, activityId: 9, sessionDate: yesterday, startTime: "09:00", endTime: "10:00", createdAt: "2026-11-01T00:00:00.000Z" }]));
  await page.route("**/api/activities/9/enrollments", (route) => fulfill(route, {
    activityId: 9, activityName: "Actividad finalizada ayer", totalEnrolled: 1, capacity: 20,
    enrollments: [{ enrollmentId: 31, enrollmentDate: "2026-11-01", student }],
  }));
  await page.route("**/api/activities/9/sessions/12/attendance", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      await fulfill(route, { id: 51, ...body, activityId: 9, sessionId: 12, registrationDate: new Date().toISOString() }, 201);
      return;
    }
    await fulfill(route, { activityId: 9, sessionId: 12, attendance: [] });
  });

  await login(page, organizer.email);
  await page.goto("/organizer/activities/9/attendance");
  await page.getByRole("button", { name: "Presente" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Asistencia registrada." })).toBeVisible();
});

test("F3: el estudiante consulta su porcentaje y elegibilidad de certificado", async ({ page }) => {
  await mockAuth(page);
  await page.route("**/api/activities/my-enrollments", (route) => fulfill(route, [{
    enrollmentId: 31,
    enrollmentDate: "2026-11-01",
    activity: { id: 9, name: "Actividad certificable", date: "2026-11-20", startTime: "09:00", endTime: "10:00", status: "FINISHED", imageUrl: null, isCertifiable: true, category: "Bienestar", location: "Campus" },
  }]));
  await page.route("**/api/certificates/activities/9/eligibility", (route) => fulfill(route, {
    activityId: 9,
    sessionsTotal: 5,
    sessionsPresent: 5,
    attendancePercentage: 100,
    minimumAttendancePercentage: 80,
    sessionsPending: 0,
    eligible: true,
  }));

  await login(page, student.email);
  await page.goto("/progress");
  await expect(page.getByRole("heading", { name: "Mi progreso" })).toBeVisible();
  await expect(page.getByText("Actividad certificable")).toBeVisible();
  await expect(page.getByText("100%")).toBeVisible();
  await expect(page.getByText("Apto")).toBeVisible();
});

test("F1: el organizador finaliza una actividad sin inscripciones", async ({ page }) => {
  await mockAuth(page, organizer);
  let finishRequested = false;
  let finished = false;
  const detail = {
    id: 10, name: "Actividad por finalizar", description: "", date: dateOffset(-1),
    startTime: "09:00", endTime: "10:00", capacity: 20, status: "ACTIVE",
    registrationDeadline: "2026-11-29T08:00:00.000Z", isCertifiable: false,
    minAttendancePercentage: 80, imageUrl: null, activityType: null, location: null,
    organizer: { ...organizer, status: "ACTIVE" }, createdAt: "2026-11-01T00:00:00.000Z",
  };
  await page.route("**/api/activities/10", async (route) => {
    if (route.request().method() === "PATCH") {
      finishRequested = route.request().postDataJSON().status === "FINISHED";
      finished = finishRequested;
      await fulfill(route, { ...detail, status: "FINISHED" });
      return;
    }
    await fulfill(route, { ...detail, status: finished ? "FINISHED" : "ACTIVE" });
  });
  await page.route("**/api/activities/10/sessions", (route) => fulfill(route, []));
  await page.route("**/api/activities/10/enrollments", (route) => fulfill(route, {
    activityId: 10, activityName: detail.name, totalEnrolled: 0, capacity: 20, enrollments: [],
  }));

  await login(page, organizer.email);
  await page.goto("/organizer/activities/10");
  await page.getByRole("button", { name: "Finalizar actividad" }).click();
  await expect(page.getByRole("link", { name: "Ver retroalimentación" })).toBeVisible();
  expect(finishRequested).toBe(true);
});
