
import { test, expect } from '@playwright/test'

test('El perfil de invitado funciona', async ({ page }) => {
  await page.goto('/perfil')

  await expect(
    page.getByRole('heading', {
      name: 'Mi perfil',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByRole('heading', {
      name: 'Invitado',
      exact: true,
    }),
  ).toBeVisible()

  await expect(
    page.getByText(
      'Todavía no tienes partidas',
      { exact: true },
    ),
  ).toBeVisible()
})

test('El perfil muestra estadísticas de demostración', async ({ page }) => {
  await page.goto('/perfil?preview=true')

  await expect(
    page.getByText('62,5%', { exact: true }),
  ).toBeVisible()

  await expect(
    page.getByRole('heading', {
      name: 'Rendimiento por atributo',
    }),
  ).toBeVisible()
})

test('El perfil separa las estadísticas por modalidad', async ({ page }) => {
  await page.goto('/perfil?preview=true')

  await page.getByRole('button', {
    name: 'Contra CPU',
    exact: true,
  }).click()

  await expect(
    page.getByText('75%', { exact: true }).first(),
  ).toBeVisible()
})

test('El historial permite filtrar partidas personalizadas', async ({ page }) => {
  await page.goto('/perfil?preview=true')

  await page.getByRole('button', {
    name: 'Contra CPU',
    exact: true,
  }).click()

  await page.getByRole('button', {
    name: 'Personalizadas',
    exact: true,
  }).click()

  await expect(
    page.getByText('Empate', { exact: true }),
  ).toBeVisible()

  await expect(
    page.getByText('Victoria', { exact: true }),
  ).toHaveCount(0)
})

test('El perfil muestra los siete atributos', async ({ page }) => {
  await page.goto('/perfil?preview=true')

  await expect(
    page.getByRole('progressbar'),
  ).toHaveCount(7)
})
