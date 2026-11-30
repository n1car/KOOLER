import { expect, request, type APIRequestContext, type Page, test } from "@playwright/test";

const apiURL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api"
).replace(/\/$/, "");
const organizerEmail =
  process.env.E2E_ORGANIZER_EMAIL ?? "organizador@icesi.edu.co";
const studentEmail = process.env.E2E_STUDENT_EMAIL ?? "estudiante@icesi.edu.co";
const password = process.env.E2E_PASSWORD ?? "Password123!";

type SessionData = { id: number };
type ActivityFixture = { id: number; sessions: SessionData[]; name: string };
type AuthResponse = { accessToken: string; user: { id: number } };

async function login(
  api: APIRequestContext,
  email: string,
): Promise<AuthResponse> {
  const response = await api.post(`${apiURL}/auth/login`, {
    data: { email, password },
  });
  expect(response.status(), `login for ${email}`).toBe(200);
  return response.json();
}

async function createFixture(sessionCount: number): Promise<{
  api: APIRequestContext;
  organizer: AuthResponse;
  student: AuthResponse;
  activity: ActivityFixture;
}> {
  const api = await request.newContext();
  const [organizer, student] = await Promise.all([
    login(api, organizerEmail),
    login(api, studentEmail),
  ]);
  const organizerHeaders = {
    Authorization: `Bearer ${organizer.accessToken}`,
  };
  const studentHeaders = { Authorization: `Bearer ${student.accessToken}` };
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const activityDate = new Date();
  activityDate.setDate(activityDate.getDate() + 30);
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 29);
  const sessionDate = new Date();
  sessionDate.setDate(sessionDate.getDate() - 2);

  const sessions = Array.from({ length: sessionCount }, (_, index) => {
    const date = new Date(sessionDate);
    date.setDate(date.getDate() - index);
    return {
      sessionDate: date.toISOString().slice(0, 10),
      startTime: "09:00",
      endTime: "10:00",
    };
  });

  const created = await api.post(`${apiURL}/activities`, {
    headers: organizerHeaders,
    data: {
      name: `E2E F3 ${unique}`,
      description: "Actividad de prueba automatizada F3.",
      date: activityDate.toISOString().slice(0, 10),
      startTime: "09:00",
      endTime: "10:00",
      capacity: 5,
      registrationDeadline: deadline.toISOString(),
      isCertifiable: true,
      minAttendancePercentage: 80,
    },
  });
  expect(created.status(), "crear actividad controlada").toBe(201);
  const activity = (await created.json()) as ActivityFixture;

  const enrollment = await api.post(
    `${apiURL}/activities/${activity.id}/enroll`,
    { headers: studentHeaders },
  );
  expect(
    enrollment.status(),
    `inscribir estudiante demo: ${await enrollment.text()}`,
  ).toBe(200);

  for (const session of sessions) {
    const createdSession = await api.post(
      `${apiURL}/activities/${activity.id}/sessions`,
      { headers: organizerHeaders, data: session },
    );
    expect(
      createdSession.status(),
      `crear sesión de prueba: ${await createdSession.text()}`,
    ).toBe(201);
  }

  const finished = await api.patch(`${apiURL}/activities/${activity.id}`, {
    headers: organizerHeaders,
    data: { status: "FINISHED" },
  });
  expect(finished.status(), "finalizar actividad para habilitar asistencia").toBe(
    200,
  );

  const sessionResponse = await api.get(
    `${apiURL}/activities/${activity.id}/sessions`,
  );
  expect(sessionResponse.status()).toBe(200);
  activity.sessions = (await sessionResponse.json()) as SessionData[];
  expect(activity.sessions).toHaveLength(sessionCount);
  return { api, organizer, student, activity };
}

async function signIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo institucional").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Perfil" }).click();
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/);
}

test("organizador registra asistencia y estudiante descarga el certificado elegible", async ({
  page,
}) => {
  const fixture = await createFixture(1);
  try {
    await signIn(page, organizerEmail);
    await expect(page).toHaveURL(/\/organizer\/activities$/);
    await page.goto(`/organizer/activities/${fixture.activity.id}/attendance`);
    await expect(page.getByText("Sesión 1 de 1")).toBeVisible();
    await expect(page.getByText(studentEmail)).toBeVisible();

    await page.getByRole("button", { name: "Presente" }).click();
    await expect(page.getByRole("status")).toHaveText("Asistencia registrada.");
    await expect(
      page.getByRole("button", { name: "Presente" }),
    ).toBeDisabled();

    await signOut(page);
    await signIn(page, studentEmail);
    await page.goto("/progress");
    const progress = page.locator("article").filter({
      hasText: fixture.activity.name,
    });
    await expect(progress).toBeVisible();
    await expect(progress).toContainText("100%");
    await expect(progress).toContainText("1/1 clases");
    await expect(progress).toContainText("mínimo 80%");
    await expect(progress).toContainText("Apto");

    await page.goto(`/activities/${fixture.activity.id}`);
    await expect(
      page.getByRole("button", { name: /Descargar certificado PDF/i }),
    ).toBeVisible();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Descargar certificado PDF/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^certificate-.+\.pdf$/);
    const stream = await download.createReadStream();
    expect(stream).not.toBeNull();
    const chunks: Buffer[] = [];
    for await (const chunk of stream!) chunks.push(Buffer.from(chunk));
    expect(Buffer.concat(chunks).subarray(0, 5).toString()).toBe("%PDF-");
  } finally {
    await fixture.api.dispose();
  }
});

test("asistencia inferior al mínimo no habilita certificado y estudiante no accede al control", async ({
  page,
}) => {
  const fixture = await createFixture(2);
  try {
    await signIn(page, organizerEmail);
    await expect(page).toHaveURL(/\/organizer\/activities$/);
    await page.goto(`/organizer/activities/${fixture.activity.id}/attendance`);
    await expect(page.getByText("Sesión 1 de 2")).toBeVisible();
    await expect(page.getByText(studentEmail)).toBeVisible();

    await page.getByLabel("Sesión").selectOption(String(fixture.activity.sessions[0].id));
    await page.getByRole("button", { name: "Presente" }).click();
    await expect(page.getByRole("status")).toHaveText("Asistencia registrada.");

    await page.getByLabel("Sesión").selectOption(String(fixture.activity.sessions[1].id));
    await page.getByRole("button", { name: "Ausente" }).click();
    await expect(page.getByRole("status")).toHaveText("Asistencia registrada.");

    await signOut(page);
    await signIn(page, studentEmail);
    await page.goto("/progress");
    const progress = page.locator("article").filter({
      hasText: fixture.activity.name,
    });
    await expect(progress).toBeVisible();
    await expect(progress).toContainText("50%");
    await expect(progress).toContainText("1/2 clases");
    await expect(progress).toContainText("mínimo 80%");
    await expect(progress).toContainText("Pendiente");

    await page.goto(`/activities/${fixture.activity.id}`);
    await expect(
      page.getByText(/Tu asistencia actual es 50%, por debajo del mínimo requerido de 80%/i),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Descargar certificado PDF/i }),
    ).toHaveCount(0);

    await page.goto(`/organizer/activities/${fixture.activity.id}/attendance`);
    await expect(page).toHaveURL(/\/home$/);
  } finally {
    await fixture.api.dispose();
  }
});
