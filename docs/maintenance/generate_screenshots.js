const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// Configurations
const BASE_URL = 'http://localhost:4200';
const CLIENT_ID = 1;
const PATIENT_ID = 1;
const OUTPUT_DIR = path.join(process.cwd(), 'docs', 'screenshots');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const VIEWPORTS = {
  desktop: { id: 'desktop', width: 1280, height: 800, isMobile: false, hasTouch: false, deviceScaleFactor: 2 },
  phonePortrait: { id: 'phone_portrait', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  phoneLandscape: { id: 'phone_landscape', width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  tabletPortrait: { id: 'tablet_portrait', width: 768, height: 1024, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  tabletLandscape: { id: 'tablet_landscape', width: 1024, height: 768, isMobile: false, hasTouch: true, deviceScaleFactor: 2 },
};

const RESPONSIVE_VIEWPORTS = [
  VIEWPORTS.phonePortrait,
  VIEWPORTS.phoneLandscape,
  VIEWPORTS.tabletPortrait,
  VIEWPORTS.tabletLandscape,
];

// CLI flags:
//   node docs/maintenance/generate_screenshots.js              -> desktop only
//   node docs/maintenance/generate_screenshots.js --responsive -> phone & tablet portrait/landscape
//   node docs/maintenance/generate_screenshots.js --all        -> desktop + phone & tablet portrait/landscape
//   add --viewports=phone_portrait,desktop to limit viewports and --only=patients,clients_empty to capture just those routes (patients_empty / clients_empty = no data)
const args = process.argv.slice(2);
const runResponsive = args.includes('--responsive') || args.includes('--all');
const runDesktop = !args.includes('--responsive') || args.includes('--all');
const viewportArg = args.find((a) => a.startsWith('--viewports='));
const viewportFilter = viewportArg ? new Set(viewportArg.slice(12).split(',')) : null;
const activeViewports = [
  ...(runDesktop ? [VIEWPORTS.desktop] : []),
  ...(runResponsive ? RESPONSIVE_VIEWPORTS : []),
].filter((v) => !viewportFilter || viewportFilter.has(v.id));

const RESPONSIVE_ROUTE_NAMES = new Set([
  'dashboard',
  'patients',
  'patients_empty',
  'clients',
  'clients_empty',
  'settings',
  'tasks',
  'messages',
  'invoices',
  'appointments',
  'patient_history',
  'patient_history_add',
  'patient_history_print',
  'patient_appointments',
  'patient_invoices',
  'client_info',
  'client_patients',
  'client_patients_add',
  'client_financial',
  'user_settings',
]);

// --- RICH MOCK DATA ---
// Base64url-encoded {"alg":"HS256","typ":"JWT"}.{"sub":"1","email":"admin@springfieldvet.com","role":"OFFICE_ADMIN","roles":["OFFICE_ADMIN"],"exp":4102444800}.signature
const MOCK_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiIxIiwiZW1haWwiOiJhZG1pbkBzcHJpbmdmaWVsZHZldC5jb20iLCJyb2xlIjoiT0ZGSUNFX0FETUlOIiwiY29uZmlnIjoxLCJleHAiOjQxMDI0NDQ4MDB9.' +
  'mock-signature-for-local-screenshot-audit';

const MOCK_USER = {
  id: 1,
  email: 'admin@springfieldvet.com',
  firstName: 'Admin',
  lastName: 'User',
  name: 'Admin User',
  role: 'OFFICE_ADMIN',
  roles: ['OFFICE_ADMIN'],
  active: true,
};

const MOCK_AUTH_RESPONSE = {
  access_token: MOCK_JWT,
  accessToken: MOCK_JWT,
  token: MOCK_JWT,
  user: MOCK_USER,
};

const MOCK_CONFIG = { id: 1, name: 'Paw & Healing Veterinary Clinic', logoUrl: 'logo.svg', units: 'imperial', taxRate: 8.5, currency: 'USD' };
const MOCK_PATIENT = { id: 1, name: 'Luna', species: 'Cat', breed: 'Siamese', sex: 'Female', weight: 8.5, microchipNumber: '985112000123456', color: 'Seal Point', birthDate: '2020-05-15', clientId: 1, photoUrl: null, client: { id: 1, firstName: 'Sarah', lastName: 'Jenkins', phone: '555-0123' } };
const MOCK_CLIENT = { id: 1, firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah.j@example.com', phone: '555-0123', active: true, address: '123 Maple St, Springfield', patients: [MOCK_PATIENT] };
const PET_NAMES = [['Luna','Cat','Siamese'],['Max','Dog','Labrador Retriever'],['Buddy','Dog','Golden Retriever'],['Whiskers','Cat','Maine Coon'],['Snowball','Rabbit','Holland Lop'],['Rocky','Dog','German Shepherd'],['Charlie','Dog','Beagle']];
const OWNERS = [['Sarah','Jenkins','555-0101'],['Michael','Chen','555-0201'],['Emily','Rodriguez','555-0301'],['David','Thompson','555-0401']];
const MOCK_CLIENTS = OWNERS.map(([firstName, lastName, phone], i) => ({
  id: i + 1, firstName, lastName, phone,   email: firstName.toLowerCase() + '.' + lastName.toLowerCase() + '@example-clinic-mail.com',
    active: true, address: (100 + i) + ' Maple Street, Springfield, IL 6270' + i,
  emergencyContactName: 'Alex ' + lastName, emergencyContactPhone: '555-09' + i + i, patients: [],
}));
const MOCK_PATIENTS = PET_NAMES.map(([name, species, breed], i) => ({
  id: i + 1, name, species, breed, sex: 'Female', weight: 8.5, color: 'Seal Point', birthDate: '2020-05-15',
  microchipNumber: '98511200012345' + i, rabiesTag: 'RB-' + (1000 + i), preferredProvider: 'Dr. Smith',
  clientId: MOCK_CLIENTS[i % 4].id, photoUrl: null, client: MOCK_CLIENTS[i % 4],
}));
const MOCK_HISTORY = [{ id: 1, type: 'SOAP', status: 'Locked', date: '2024-01-15', details: 'Annual Wellness Exam.', doctor: { name: 'Dr. Smith', initials: 'SS' } }];
const MOCK_VACCINATIONS = [{ id: 1, name: 'Rabies 3yr', date: '2024-01-15', dueDate: '2027-01-15', status: 'Current' }];
const MOCK_INVOICES = [{ id: 1, invoiceNumber: 'INV-1001', date: '2024-01-15', description: 'Wellness Exam', status: 'Paid', amount: 85.00, items: [] }];

function buildScreenshotFilename(routeName, viewport, theme) {
  // Always includes viewport id, dimensions, and theme so files never collide
  return `${routeName}_${viewport.id}_${viewport.width}x${viewport.height}_${theme}.png`;
}

async function ensureAuthenticated(page) {
  // Give Angular a moment to run authGuard redirect if unauthenticated
  await page.waitForTimeout(300);

  const isLoginScreen =
    page.url().includes('login') ||
    (await page.locator('button', { hasText: /Sign In/i }).count()) > 0;

  if (!isLoginScreen) return;

  // Click the "Office Admin" quick-fill card if visible, then click "Sign In"
  const officeAdminBtn = page.locator('button, [role="button"], .cursor-pointer', {
    hasText: /Office Admin/i,
  }).first();

  if ((await officeAdminBtn.count()) > 0) {
    await officeAdminBtn.click();
  }

  const signInBtn = page.locator('button', { hasText: /Sign In/i }).first();
  if ((await signInBtn.count()) > 0) {
    await signInBtn.click();
    await page.waitForURL((url) => !url.toString().includes('login'), { timeout: 10000 }).catch(() => {});
  }
}

async function setupMocks(page, { empty = false } = {}) {
  const fulfill = (d) => ({ status: 200, contentType: 'application/json', body: JSON.stringify(d) });

  await page.route('**/api/**', (route) => {
    const url = route.request().url();
    if (url.includes('auth') || url.includes('user') || url.includes('session') || url.includes('me')) {
      console.log(`      [API Auth/User] ${route.request().method()} ${url}`);
    }
    return route.fulfill(fulfill([]));
  });

  await page.route('**/api/auth/me', r => r.fulfill(fulfill(MOCK_USER)));
  await page.route('**/api/auth/profile', r => r.fulfill(fulfill(MOCK_USER)));
  await page.route('**/api/auth/session', r => r.fulfill(fulfill(MOCK_AUTH_RESPONSE)));
  await page.route('**/api/auth/refresh', r => r.fulfill(fulfill(MOCK_AUTH_RESPONSE)));
  await page.route('**/api/auth/login', r => r.fulfill(fulfill(MOCK_AUTH_RESPONSE)));
  await page.route('**/api/users/me', r => r.fulfill(fulfill(MOCK_USER)));

  await page.route('**/api/config', r => r.fulfill(fulfill(MOCK_CONFIG)));
  await page.route(url => url.pathname.includes('/patients/1'), r => r.fulfill(fulfill(MOCK_PATIENT)));
  await page.route(url => url.pathname.includes('/clients/1'), r => r.fulfill(fulfill(MOCK_CLIENT)));
  await page.route(url => url.pathname.endsWith('/patients'), r => r.fulfill(fulfill(empty ? [] : MOCK_PATIENTS)));
  await page.route(url => url.pathname.endsWith('/clients'), r => r.fulfill(fulfill(empty ? [] : MOCK_CLIENTS)));
  await page.route('**/history', r => r.fulfill(fulfill(MOCK_HISTORY)));
  await page.route('**/vaccinations', r => r.fulfill(fulfill(MOCK_VACCINATIONS)));
  await page.route('**/invoices', r => r.fulfill(fulfill(MOCK_INVOICES)));
}

async function captureRoute(browserState, route, theme, viewport) {
  if (!browserState.browser || !browserState.browser.isConnected()) {
    browserState.browser = await chromium.launch({
      headless: true,
      args: ['--disable-dev-shm-usage', '--no-sandbox'],
    });
  }

  const context = await browserState.browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
    deviceScaleFactor: viewport.deviceScaleFactor,
    serviceWorkers: 'block',
  });
  const page = await context.newPage();

  try {
    await setupMocks(page, { empty: !!route.empty });
    page.on('console', msg => {
      if (msg.text().includes('Syncing')) console.log(`      [Browser] ${msg.text()}`);
      else if (msg.type() === 'error') console.log(`      [Browser error] ${msg.text()}`);
    });

    await page.addInitScript(({ t, user, jwt }) => {
      window.localStorage.setItem('user-theme', t);
      window.localStorage.setItem('theme', t);
      window.localStorage.setItem('auth_token', jwt);
      window.localStorage.setItem('access_token', jwt);
      window.localStorage.setItem('token', jwt);
      window.localStorage.setItem('currentUser', JSON.stringify(user));
      window.localStorage.setItem('user', JSON.stringify(user));
      window.sessionStorage.setItem('auth_token', jwt);
      window.sessionStorage.setItem('access_token', jwt);
      window.sessionStorage.setItem('currentUser', JSON.stringify(user));
    }, { t: theme, user: MOCK_USER, jwt: MOCK_JWT });

    console.log(`  -> ${route.name} [${viewport.id} ${viewport.width}x${viewport.height}]`);
    await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'load', timeout: 30000 });

    await ensureAuthenticated(page);

    if (!page.url().endsWith(route.path)) {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: 'load', timeout: 30000 });
    }

    await page.evaluate((t) => {
      if (t === 'dark') {
        document.documentElement.classList.add('dark-theme', 'dark');
        document.body.classList.add('dark-theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark-theme', 'dark');
        document.body.classList.remove('dark-theme', 'dark');
      }
    }, theme);

    await page.addStyleTag({ content: `*, *::before, *::after { transition: none !important; animation: none !important; }` });

    const componentMarkers = {
      'dashboard': 'app-dashboard',
      'patients': 'app-patients-page',
      'clients': 'app-clients-page',
      'settings': 'app-clinic-settings',
      'client_info': 'app-client-info',
      'tasks': 'app-tasks-page',
      'messages': 'app-messages-page',
      'invoices': 'app-invoices-page',
      'appointments': 'app-appointments-page',
    };

    const markerKey = route.name.replace(/_(add|print|empty)$/, '');
    let marker = componentMarkers[markerKey];
    if (!marker && markerKey.startsWith('patient_')) {
      const tabName = markerKey.replace('patient_', '');
      marker = `app-patient-${tabName.replace('_', '-')}`;
    } else if (!marker && markerKey.startsWith('client_')) {
      const tabName = markerKey.replace('client_', '');
      marker = `app-client-${tabName.replace('_', '-')}`;
    }
    marker = marker || 'body';

    const isTable = !route.empty && ['patients', 'clients', 'tasks', 'invoices', 'appointments'].includes(markerKey) || markerKey.startsWith('patient_') || markerKey.startsWith('client_');

    await page.waitForFunction((args) => {
      const comp = document.querySelector(args.marker);
      const spinner = document.querySelector('mat-spinner, .mat-mdc-progress-spinner, .loading-spinner');
      const isVisible = comp && (!spinner || spinner.offsetWidth === 0);

      let hasContent = false;
      if (comp) {
        if (args.isTable) {
          hasContent = !!comp.querySelector('mat-row, tr.mat-mdc-row, tbody tr, tr.mat-mdc-no-data-row, mat-card, .grid');
        } else {
          hasContent = !!comp.querySelector('mat-card, .grid, .p-6, h1, h2');
        }
      }

      if (!isVisible || !hasContent) {
        console.log(`Syncing ${args.name}: Marker=${args.marker}, Visible=${!!isVisible}, Content=${hasContent}`);
      }
      return isVisible && hasContent;
    }, { marker, isTable, name: route.name }, { timeout: 15000 }).catch(() => {
      console.warn(`    Warning: Synchronization incomplete for ${route.name}.`);
    });

    if (route.action) {
      await route.action(page);
      await page.waitForTimeout(1000);
    }

    // Web fonts (Inter/Roboto/Material Icons) change text widths; capture only after they load,
    // otherwise fallback fonts wrap differently than real browsers/emulators.
    await page.evaluate(() => document.fonts.ready);
    const interLoaded = await page.evaluate(() => document.fonts.check('16px Inter'));
    if (!interLoaded) {
      console.warn('    [Fonts] Inter not loaded (offline?) - layout may differ from a real browser.');
    }

    await page.waitForTimeout(2000);
    await page.mouse.move(0, 0);

    const overflowPx = await page.evaluate(() => {
      return Math.ceil(document.documentElement.scrollWidth - window.innerWidth);
    });
    if (overflowPx > 0) {
      console.warn(`    [Overflow +${overflowPx}px] ${route.name} @ ${viewport.id} (${viewport.width}x${viewport.height}) [${theme}]`);
    }

    const filename = buildScreenshotFilename(route.name, viewport, theme);
    await page.screenshot({ path: path.join(OUTPUT_DIR, filename) });
  } catch (err) {
    console.error(`    Error in ${route.name} (${viewport.id}): ${err.message}`);
  } finally {
    await context.close().catch(() => {});
  }
}

async function generateScreenshots() {
  const browserState = { browser: null };
  const patientTabs = [
    'history', 'vaccinations', 'prescriptions', 'appointments',
    'boarding', 'tasks', 'estimates', 'forms', 'invoices', 'labs', 'reminders',
  ];

  const routes = [
    { path: '/#/dashboard', name: 'dashboard' },
    { path: '/#/patients', name: 'patients' },
    { path: '/#/patients', name: 'patients_empty', empty: true },
    { path: '/#/clients', name: 'clients' },
    { path: '/#/clients', name: 'clients_empty', empty: true },
    { path: '/#/settings', name: 'settings' },
    { path: '/#/tasks', name: 'tasks' },
    { path: '/#/messages', name: 'messages' },
    { path: '/#/invoices', name: 'invoices' },
    { path: '/#/appointments', name: 'appointments' },
  ];

  for (const tab of patientTabs) {
    routes.push({ path: `/#/patients/${PATIENT_ID}/${tab}`, name: `patient_${tab}` });
    routes.push({
      path: `/#/patients/${PATIENT_ID}/${tab}`,
      name: `patient_${tab}_add`,
      action: async (page) => {
        const addBtn = page.locator('button', { hasText: /Add /i });
        if (await addBtn.count() > 0) {
          await addBtn.first().click();
        } else {
          const primaryBtn = page.locator('button[color="primary"]');
          if (await primaryBtn.count() > 0) {
            await primaryBtn.first().click();
          }
        }
        await page.waitForSelector('mat-dialog-container', { state: 'visible' });
      },
    });
    routes.push({
      path: `/#/patients/${PATIENT_ID}/${tab}`,
      name: `patient_${tab}_print`,
      action: async (page) => {
        await page.click('button[matTooltip="Print"]');
        await page.waitForSelector('mat-dialog-container', { state: 'visible' });
      },
    });
  }

  const clientTabsWithAdd = [
    'patients', 'financial', 'appointments', 'boarding',
    'tasks', 'reminders', 'forms', 'messaging',
  ];

  routes.push({ path: `/#/clients/${CLIENT_ID}/info`, name: 'client_info' });

  for (const tab of clientTabsWithAdd) {
    routes.push({ path: `/#/clients/${CLIENT_ID}/${tab}`, name: `client_${tab}` });
    routes.push({
      path: `/#/clients/${CLIENT_ID}/${tab}`,
      name: `client_${tab}_add`,
      action: async (page) => {
        const addBtn = page.locator('mat-tab-nav-panel button', { hasText: /Add /i });
        if (await addBtn.count() > 0) {
          await addBtn.first().click();
        } else {
          const primaryBtn = page.locator('mat-tab-nav-panel button[color="primary"]');
          if (await primaryBtn.count() > 0) {
            await primaryBtn.first().click();
          }
        }
        await page.waitForSelector('mat-dialog-container', { state: 'visible' });
      },
    });
  }

  routes.push({ path: '/#/settings/branding', name: 'user_settings' });

  console.log('Starting screenshot generation (STRICT SYNC MODE)...\n');

  const onlyArg = args.find((a) => a.startsWith('--only='));
  const only = onlyArg ? new Set(onlyArg.slice(7).split(',')) : null;
  const selectedRoutes = only ? routes.filter((r) => only.has(r.name)) : routes;

  for (const theme of ['light', 'dark']) {
    console.log(`\nCapturing in ${theme} mode...`);
    for (const viewport of activeViewports) {
      const routesForViewport = viewport.id === 'desktop'
        ? selectedRoutes
        : selectedRoutes.filter(r => RESPONSIVE_ROUTE_NAMES.has(r.name));

      for (const route of routesForViewport) {
        await captureRoute(browserState, route, theme, viewport);
      }
    }
  }

  if (browserState.browser) await browserState.browser.close();
  console.log('\nScreenshot generation complete!');
}

generateScreenshots().catch(err => {
  console.error('Fatal Error:', err);
  process.exit(1);
});