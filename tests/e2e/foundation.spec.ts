
import { test, expect } from '@playwright/test'

test('La página principal de MULTINAO funciona', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('MULTINAO')

  await expect(
    page.getByRole('heading', {
      name: 'MULTINAO',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('link', { name: 'Jugar ahora' }),
  ).toBeVisible()
})

test('La navegación a universos funciona', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', {
    name: 'Jugar ahora',
  }).click()

  await expect(page).toHaveURL(/\/universos$/)

  await expect(
    page.getByRole('heading', {
      name: 'Universos',
      exact: true,
    }),
  ).toBeVisible()
})

test('El formulario para unirse a salas funciona', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', {
    name: 'Unirse a sala',
    exact: true,
  }).first().click()

  const dialog = page.getByRole('dialog')

  await expect(dialog).toBeVisible()

  await dialog.getByLabel('Código de sala').fill('abc234')

  await expect(
    dialog.getByLabel('Código de sala'),
  ).toHaveValue('ABC234')

  await dialog.getByRole('link', {
    name: 'Unirse a la sala',
  }).click()

  await expect(page).toHaveURL(/\/sala\/ABC234$/)

  await expect(
    page.getByRole('heading', {
      name: 'Unirse a sala ABC234',
      exact: true,
    }),
  ).toBeVisible()
})

test('La biblioteca de My Hero Academia funciona', async ({ page }) => {
  await page.goto('/universos')

  await page.getByRole('link', {
    name: 'Explorar universo',
  }).click()

  await expect(page).toHaveURL(
    /\/universos\/my-hero-academia$/,
  )

  await expect(
    page.getByRole('heading', {
      name: 'My Hero Academia',
      exact: true,
    }),
  ).toBeVisible()

  await page.getByRole('link', {
    name: 'Jugar Build',
  }).click()

  await expect(page).toHaveURL(/\/jugar\/build$/)
})

test('La selección de modalidades de Build funciona', async ({ page }) => {
  await page.goto('/jugar/build')

  await page.getByRole('button', {
    name: 'Difícil',
    exact: true,
  }).click()

  await expect(
    page.getByRole('button', {
      name: 'Difícil',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', {
    name: /Multijugador/,
  }).click()

  await page.getByRole('button', {
    name: '2 vs 2',
    exact: true,
  }).click()

  await expect(
    page.getByRole('button', {
      name: '2 vs 2',
      exact: true,
    }),
  ).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', {
    name: /Personalizada/,
  }).click()

  await page.getByRole('button', {
    name: 'Crear sala',
    exact: true,
  }).click()

  await expect(page).toHaveURL(/\/sala\/[A-Z0-9]{6}$/)

  await expect(
    page.getByLabel('Formato', { exact: true }),
  ).toHaveValue('2v2')

  await expect(
    page.getByLabel('Tiempo por ronda'),
  ).toBeVisible()
})

test('El lobby contra CPU funciona', async ({ page }) => {
  await page.goto('/jugar/build')

  await page.getByRole('button', {
    name: 'Difícil',
    exact: true,
  }).click()

  await page.getByRole('button', {
    name: 'Preparar partida',
  }).click()

  await expect(
    page.getByRole('heading', {
      name: 'CPU Difícil',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('button', {
      name: 'Iniciar partida',
    }),
  ).toBeEnabled()
})

test('Se pueden añadir y eliminar bots en una sala real', async ({ page }) => {
  await page.goto('/jugar/build')
  await page.getByRole('button', { name: /Multijugador/ }).click()
  await page.getByRole('button', { name: 'Todos contra todos (4)', exact: true }).click()
  await page.getByRole('button', { name: 'Crear sala', exact: true }).click()
  await expect(page.getByText('Conectado', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Añadir CPU' })).toHaveCount(3)
  await page.getByRole('button', { name: 'Añadir CPU' }).first().click()
  await expect(page.getByRole('heading', { name: 'CPU 1', exact: true })).toBeVisible()
  await page.getByLabel('Dificultad').selectOption('hard')
  await expect(page.getByLabel('Dificultad')).toHaveValue('hard')
  await page.getByRole('button', { name: 'Eliminar CPU' }).click()
  await expect(page.getByRole('button', { name: 'Añadir CPU' })).toHaveCount(3)
  await page.getByRole('button', { name: 'Abandonar sala' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('El backend de MULTINAO responde', async ({ request }) => {
  const response = await request.get(
    'http://127.0.0.1:8787/api/health',
  )

  expect(response.status()).toBe(200)

  const data = await response.json()

  expect(data.success).toBe(true)
  expect(data.project).toBe('MULTINAO')
  expect(data.status).toBe('online')
})
