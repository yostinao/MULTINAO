
import { test, expect } from '@playwright/test'

const resolutions = [
  { width: 1920, height: 1080 },
  { width: 1600, height: 900 },
  { width: 1366, height: 768 },
  { width: 390, height: 844 },
]

for (const resolution of resolutions) {
  test(
    `Build funciona en ${resolution.width}x${resolution.height}`,
    async ({ page }) => {
      await page.setViewportSize(resolution)

      await page.goto('/dev/build?mode=cpu')

      await expect(
        page.getByRole('heading', {
          name: 'BUILD',
          exact: true,
        }),
      ).toBeVisible()

      await expect(
        page.getByRole('button', {
          name: /: Seleccionar$/,
        }),
      ).toHaveCount(7)

      await page.getByRole('button', {
        name: 'Fuerza: Seleccionar',
        exact: true,
      }).click()

      await expect(
        page.getByRole('button', {
          name: /: Seleccionar$/,
        }),
      ).toHaveCount(6)

      const hasHorizontalOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          window.innerWidth + 2,
      )

      expect(hasHorizontalOverflow).toBe(false)
    },
  )
}

test('Cuatro jugadores caben horizontalmente en escritorio', async ({ page }) => {
  await page.setViewportSize({
    width: 1366,
    height: 768,
  })

  await page.goto('/dev/build?mode=online&format=ffa4')

  await expect(
    page.getByRole('heading', {
      name: 'Jugador 4',
      exact: true,
    }),
  ).toBeVisible()

  const hasHorizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      window.innerWidth + 2,
  )

  expect(hasHorizontalOverflow).toBe(false)
})
