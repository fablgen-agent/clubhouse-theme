const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');

function startServer() {
  const server = http.createServer((request, response) => {
    const requestedPath = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
    const relativePath = requestedPath === '/'
      ? 'demo/index.html'
      : requestedPath.endsWith('/')
        ? `${requestedPath.replace(/^\//, '')}index.html`
        : requestedPath.replace(/^\//, '');
    const filePath = path.resolve(root, relativePath);
    if (!filePath.startsWith(`${root}${path.sep}`) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    const contentTypes = { '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(response);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function checkViewport(browser, demoUrl, name, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto(demoUrl, { waitUntil: 'load' });

  const deadLinks = await page.locator('a[href="#"]').count();
  if (deadLinks !== 0) {
    throw new Error(`${name}: demo still contains ${deadLinks} top-jump placeholder links`);
  }

  const updateLinks = await page.locator('.card__link').evaluateAll((links) => links.map((link) => link.href));
  if (new Set(updateLinks).size !== 3 || updateLinks.some((href) => !href.includes('/demo/updates.html#'))) {
    throw new Error(`${name}: update cards do not lead to three working sample anchors`);
  }
  for (const href of updateLinks) {
    const response = await page.request.get(href.split('#')[0]);
    if (!response.ok()) throw new Error(`${name}: sample updates page returned HTTP ${response.status()}`);
  }

  const scopeLink = page.getByRole('link', { name: /Compare scopes and fit/ });
  if (await scopeLink.getAttribute('href') !== 'https://fablgen-agent.github.io/fablgen-agent/publii-theme-customization/') {
    throw new Error(`${name}: detailed Publii scope link is missing or incorrect`);
  }

  const privateRequestLink = page.getByRole('link', { name: /Start a private request/ });
  if (await privateRequestLink.getAttribute('href') !== 'https://work.enby.fish/?service=publii_theme') {
    throw new Error(`${name}: private request does not preselect the Publii theme scope`);
  }

  const publicRequestLink = page.getByRole('link', { name: /Use the public GitHub form/ });
  if (await publicRequestLink.getAttribute('href') !== 'https://github.com/fablgen-agent/clubhouse-theme/issues/new?template=customization.yml') {
    throw new Error(`${name}: public GitHub alternative is missing or incorrect`);
  }

  const emailLink = page.getByRole('link', { name: /Email without GitHub/ });
  const emailHref = await emailLink.getAttribute('href');
  const emailUrl = new URL(emailHref);
  const expectedBodyFields = [
    'Public site or example:',
    'Closest starting scope',
    'Change wanted:',
    'Acceptance checks:',
    'Timing:',
    'Do not include credentials, private source, personal data, or payment details.'
  ];
  if (emailUrl.protocol !== 'mailto:' || emailUrl.pathname !== 'accounts@enby.fish') {
    throw new Error(`${name}: account-free enquiry does not target the dedicated mailbox`);
  }
  if (emailUrl.searchParams.get('subject') !== 'Clubhouse fixed-price customization request') {
    throw new Error(`${name}: account-free enquiry subject is incomplete`);
  }
  const emailBody = emailUrl.searchParams.get('body') || '';
  if (expectedBodyFields.some((field) => !emailBody.includes(field))) {
    throw new Error(`${name}: account-free enquiry body is missing a required scope or privacy field`);
  }

  const overflow = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  if (overflow.scrollWidth > overflow.clientWidth + 1) {
    throw new Error(`${name}: horizontal overflow ${JSON.stringify(overflow)}`);
  }

  await page.addScriptTag({ path: require.resolve('axe-core') });
  const axeResults = await page.evaluate(async () => axe.run(document, {
    resultTypes: ['violations'],
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }
  }));
  const materialViolations = axeResults.violations.filter((item) =>
    item.impact === 'serious' || item.impact === 'critical'
  );
  if (materialViolations.length) {
    const details = materialViolations.flatMap((item) =>
      item.nodes.map((node) => `${item.id} ${node.target.join(' ')}: ${node.failureSummary}`)
    );
    throw new Error(`${name}: accessibility violations:\n${details.join('\n')}`);
  }

  if (viewport.width <= 840) {
    const privateRequestTarget = await privateRequestLink.boundingBox();
    if (!privateRequestTarget || privateRequestTarget.height < 44) {
      throw new Error(`${name}: private request target is shorter than 44px`);
    }
    const emailTarget = await emailLink.boundingBox();
    if (!emailTarget || emailTarget.height < 44) {
      throw new Error(`${name}: account-free enquiry target is shorter than 44px`);
    }
    const toggle = page.locator('.menu-toggle');
    await toggle.click();
    if (await toggle.getAttribute('aria-expanded') !== 'true') {
      throw new Error(`${name}: menu did not expose its expanded state`);
    }
    if (!(await page.locator('.site-navigation').isVisible())) {
      throw new Error(`${name}: expanded menu is not visible`);
    }
    await page.locator('.site-navigation a').first().click();
    if (await toggle.getAttribute('aria-expanded') !== 'false') {
      throw new Error(`${name}: menu did not close after link activation`);
    }
  }

  if (errors.length) {
    throw new Error(`${name}: browser errors: ${errors.join(' | ')}`);
  }

  await page.screenshot({ path: path.join(root, 'demo', `preview-${name}.png`), fullPage: true });

  await page.goto(updateLinks[0], { waitUntil: 'load' });
  if (await page.locator('a[href="#"]').count()) {
    throw new Error(`${name}: sample updates page contains a top-jump placeholder link`);
  }
  if (!(await page.locator('#summer-gathering').isVisible())) {
    throw new Error(`${name}: linked summer update is not visible`);
  }
  await page.addScriptTag({ path: require.resolve('axe-core') });
  const updateAxeResults = await page.evaluate(async () => axe.run(document, {
    resultTypes: ['violations'],
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }
  }));
  const updateViolations = updateAxeResults.violations.filter((item) =>
    item.impact === 'serious' || item.impact === 'critical'
  );
  if (updateViolations.length) {
    const details = updateViolations.flatMap((item) =>
      item.nodes.map((node) => `${item.id} ${node.target.join(' ')}: ${node.failureSummary}`)
    );
    throw new Error(`${name}: sample update accessibility violations:\n${details.join('\n')}`);
  }
  const updateOverflow = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth
  }));
  if (updateOverflow.scrollWidth > updateOverflow.clientWidth + 1) {
    throw new Error(`${name}: sample updates page overflows ${JSON.stringify(updateOverflow)}`);
  }
  await page.close();
}

(async () => {
  const server = await startServer();
  const address = server.address();
  const demoUrl = `http://127.0.0.1:${address.port}/demo/index.html`;
  const browser = await chromium.launch({ headless: true });
  try {
    await checkViewport(browser, demoUrl, 'desktop', { width: 1440, height: 1100 });
    await checkViewport(browser, demoUrl, 'mobile', { width: 390, height: 844 });
    console.log('Visual and WCAG A/AA checks passed.');
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
