// Exported Playwright check; pass its function expression to the existing CLI run-code.
// Checks rendered labels/accessibility and real interactions; no source-text snapshots.
export default async function checkRouteTerminology(page) {
  const passed = [];
  function check(name, condition) {
    if (!condition) throw new Error(name);
    passed.push(name);
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('http://127.0.0.1:3105/map#planner-engine=leaflet');
  await page.reload(); // Reset the draft even when the URL fragment is unchanged.
  const workspace = page.locator('#planner-workspace');
  await workspace.locator('.leaflet-container').waitFor();
  await page.waitForTimeout(2200);
  for (const name of ['Reject non-essential', 'Close fundraiser invitation']) {
    const button = page.getByRole('button', { name, exact: true });
    if (await button.isVisible()) await button.click();
  }
  const invitation = page.getByRole('button', { name: 'Close fundraiser invitation', exact: true });
  if (await invitation.isVisible()) await invitation.click();
  else await invitation.waitFor({ state: 'visible', timeout: 3500 }).then(() => invitation.click()).catch(error => {
    if (error.name !== 'TimeoutError') throw error;
  });
  await workspace.getByRole('button', { name: 'Scenic journeys', exact: true }).click();
  await workspace.getByRole('button', { name: 'Customize this journey', exact: true }).click();
  const sidebar = workspace.getByRole('complementary', { name: 'Explore places and plan your route' });
  check('route heading and tab', await sidebar.getByRole('heading', { name: 'Your route', exact: true }).count() === 1
    && await sidebar.getByRole('button', { name: 'My route · 4/8', exact: true }).count() === 1);
  check('plain start and add labels', await sidebar.getByRole('button', { name: 'Start', exact: true }).count() === 1
    && await sidebar.getByRole('button', { name: 'Add stop', exact: true }).count() === 1);
  check('unsaved draft disclosure', (await sidebar.innerText()).includes('not saved and is cleared when you reload'));
  check('route marker accessible name', await workspace.getByRole('button', { name: 'Route stop 1: Brønnøysund', exact: true }).count() === 1);
  const ids = await sidebar.locator('[data-stop-id]').evaluateAll(nodes => nodes.map(node => node.dataset.stopId));
  await sidebar.getByRole('button', { name: 'Move stop 2 down', exact: true }).focus();
  await page.keyboard.press('Space');
  await sidebar.getByRole('button', { name: 'Undo', exact: true }).click();
  check('keyboard reorder and undo preserve draft', JSON.stringify(ids) === JSON.stringify(await sidebar.locator('[data-stop-id]').evaluateAll(nodes => nodes.map(node => node.dataset.stopId))));
  await sidebar.locator('summary').filter({ hasText: 'Route details and nearby places' }).click();
  check('road routing still unavailable', await sidebar.getByRole('button', { name: 'Update road route', exact: true }).isDisabled()
    && (await sidebar.innerText()).includes('No driving route, distance or travel time has been calculated'));
  await sidebar.getByRole('checkbox', { name: 'Show a straight-line preview', exact: true }).check();
  check('preview is never called a road route', (await workspace.innerText()).includes('STRAIGHT-LINE PREVIEW · not a road route'));
  await workspace.getByRole('button', { name: 'Show full route', exact: true }).click();
  await sidebar.getByRole('button', { name: 'Explore', exact: true }).click();
  check('Explore tab accessible name', await sidebar.getByRole('button', { name: 'Explore', exact: true }).getAttribute('aria-pressed') === 'true');
  await sidebar.getByRole('button', { name: 'My route · 4/8', exact: true }).click();
  await sidebar.getByRole('button', { name: 'Start', exact: true }).click();
  check('search announces start rather than internal origin', await workspace.getByRole('searchbox', { name: 'Find a destination or stop · start', exact: true }).count() === 1);
  const visibleText = await workspace.innerText();
  const accessibleTree = await workspace.ariaSnapshot();
  check('itinerary reserved for future day-by-day planning', !/itinerar|\borigin\b|fit itinerary/i.test(visibleText + accessibleTree));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  check('mobile wording fits without horizontal overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  check('mobile route action remains reachable', await workspace.getByRole('button', { name: 'Show full route', exact: true }).isVisible());
  return { passed };
}
