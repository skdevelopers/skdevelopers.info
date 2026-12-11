import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppUrl,
  filterProjects,
  matchBusinessSolution,
  resolveRouteMetadata,
  validateConsultationInput,
} from './engine';
import {
  ERP_INVARIANTS_REGISTRY,
  PROJECTS_REGISTRY,
  SITE_SETTINGS,
} from '../data/registry';

test('matchBusinessSolution maps property construction cost control to Construction ERP blueprint and returns valid registry slugs', () => {
  const result = matchBusinessSolution({
    businessCategory: 'property-construction',
    operationalChallenge: 'cost-inventory-control',
    softwareType: 'enterprise-erp',
    systemStage: 'spreadsheets-manual',
    desiredOutcome: 'cost-accountability',
  });

  assert.ok(result.blueprintTitle.includes('Construction ERP'));
  assert.ok(result.recommendedModules.some((m) => m.includes('Construction ERP')));
  assert.ok(result.recommendedModules.some((m) => m.includes('Contractor IPC Billing')));
  assert.equal(result.primaryServiceSlug, 'enterprise-erp');
  assert.ok(result.whatsappUrl.startsWith('https://wa.me/923008666716?text='));

  // Verify commerce and mobility categories resolve without missing project slugs
  const commerce = matchBusinessSolution({
    businessCategory: 'retail-wholesale',
    operationalChallenge: 'multi-branch-ledger',
    softwareType: 'ecommerce-portal',
    systemStage: 'greenfield',
    desiredOutcome: 'commercial-launch',
  });
  assert.ok(commerce.matchedProjects.some((p) => p.slug === 'oneshopint'));

  const mobility = matchBusinessSolution({
    businessCategory: 'mobility-logistics',
    operationalChallenge: 'realtime-dispatch',
    softwareType: 'realtime-mobile-web',
    systemStage: 'greenfield',
    desiredOutcome: 'commercial-launch',
  });
  assert.ok(mobility.matchedProjects.some((p) => p.slug === 'drivenow'));
});

test('filterProjects enforces publicationApproved by default and supports Hospitality POS, FinTech, and Mobility filters', () => {
  const publicProjects = filterProjects(PROJECTS_REGISTRY, 'All', false, '');
  const allProjectsWithGovernance = filterProjects(PROJECTS_REGISTRY, 'All', true, '');

  // Published flagship platforms must be visible in default public view
  assert.equal(
    publicProjects.some((p) => p.slug === 'gecim'),
    true,
    'GECIM should be visible in default public view'
  );
  assert.equal(
    publicProjects.some((p) => p.slug === 'drivenow'),
    true,
    'DriveNow should be visible in default public view'
  );
  assert.equal(
    publicProjects.some((p) => p.slug === 'oneshopint'),
    true,
    'OneShopInt should be visible in default public view'
  );
  assert.equal(
    publicProjects.some((p) => p.slug === 'sk-restaurant-cloud'),
    true,
    'SK Restaurant Cloud should be visible in default public view'
  );

  // Governed draft QMan must remain hidden by default until governance toggle is active
  assert.equal(
    publicProjects.some((p) => p.slug === 'qman'),
    false,
    'QMan draft should be hidden from default public view'
  );
  assert.ok(allProjectsWithGovernance.length > publicProjects.length);
  assert.equal(
    allProjectsWithGovernance.some((p) => p.slug === 'qman'),
    true
  );

  // Filter by specialized domain tags
  const hospitality = filterProjects(PROJECTS_REGISTRY, 'Hospitality POS', false, '');
  assert.equal(hospitality.length, 1);
  assert.equal(hospitality[0].slug, 'sk-restaurant-cloud');

  const mobility = filterProjects(PROJECTS_REGISTRY, 'Mobility', false, '');
  assert.equal(mobility[0].slug, 'drivenow');

  const concepts = filterProjects(PROJECTS_REGISTRY, 'Concepts', false, '');
  assert.equal(concepts.length, 1);
  assert.equal(concepts[0].slug, 'sk-livingsphere');
  assert.equal(concepts[0].status, 'CONCEPT / PROPOSAL');
});

test('ERP_INVARIANTS_REGISTRY defines all 6 architectural invariants with verified code proofs', () => {
  assert.equal(ERP_INVARIANTS_REGISTRY.length, 6);
  for (const inv of ERP_INVARIANTS_REGISTRY) {
    assert.ok(inv.code.startsWith('INV-'));
    assert.ok(inv.failurePrevented.length > 20);
    assert.ok(inv.engineeringMechanism.length > 20);
    assert.ok(inv.codeProof.length > 20);
    assert.ok(inv.appliedAcross.length >= 1);
  }
});

test('validateConsultationInput rejects empty/invalid inputs and passes valid consultation payloads', () => {
  const emptyCheck = validateConsultationInput({
    name: '',
    company: '',
    contactMethod: 'email',
    contactValue: 'not-an-email',
    serviceRequired: '',
    projectDescription: 'too short',
    privacyConsent: false,
  });

  assert.equal(emptyCheck.valid, false);
  assert.ok(emptyCheck.errors.name);
  assert.ok(emptyCheck.errors.company);
  assert.ok(emptyCheck.errors.contactValue);
  assert.ok(emptyCheck.errors.serviceRequired);
  assert.ok(emptyCheck.errors.projectDescription);
  assert.ok(emptyCheck.errors.privacyConsent);

  const validCheck = validateConsultationInput({
    name: 'Tariq Mahmood',
    company: 'Meridian Holdings',
    contactMethod: 'email',
    contactValue: 'tariq@meridian.example.com',
    serviceRequired: 'Enterprise ERP Development',
    projectDescription:
      'We need a multi-branch inventory and double-entry financial ERP for 6 wholesale depots.',
    privacyConsent: true,
  });

  assert.equal(validCheck.valid, true);
  assert.equal(Object.keys(validCheck.errors).length, 0);
});

test('resolveRouteMetadata handles canonical paths, dynamic service/project slugs, and legacy redirects', () => {
  const homeMeta = resolveRouteMetadata('/');
  assert.equal(homeMeta.canonicalUrl, 'https://skdevelopers.info/');
  assert.equal(homeMeta.h1, 'Your Ambition. Engineered for Scale.');

  const erpMeta = resolveRouteMetadata('/services/enterprise-erp');
  assert.equal(erpMeta.canonicalUrl, 'https://skdevelopers.info/services/enterprise-erp');
  assert.equal(erpMeta.breadcrumbs.length, 3);

  const gecimMeta = resolveRouteMetadata('/projects/gecim');
  assert.equal(gecimMeta.canonicalUrl, 'https://skdevelopers.info/projects/gecim');

  const legacyRedirect = resolveRouteMetadata('/portfolio');
  assert.equal(legacyRedirect.redirectTo, '/projects');
  assert.equal(legacyRedirect.canonicalUrl, 'https://skdevelopers.info/projects');
});

test('buildWhatsAppUrl encodes official SK Developers WhatsApp numbers and custom recipient context', () => {
  const url = buildWhatsAppUrl({
    service: 'Enterprise ERP',
    subject: 'SKOS Cloud Inquiry',
    pagePath: '/projects/skos-cloud',
  });
  assert.ok(url.startsWith('https://wa.me/923008666716?text='));
  assert.ok(url.includes(encodeURIComponent('Enterprise ERP')));

  const riazUrl = buildWhatsAppUrl({
    recipientNumber: SITE_SETTINGS.contact.salesHead.whatsappNumber,
    recipientName: SITE_SETTINGS.contact.salesHead.name,
    subject: 'SK Restaurant Cloud Pilot Demo',
    pagePath: '/projects/sk-restaurant-cloud',
  });
  assert.ok(riazUrl.startsWith('https://wa.me/923009703738?text='));
  assert.ok(riazUrl.includes(encodeURIComponent('Riaz Ahmad Wattoo')));
});

test('SITE_SETTINGS and PROJECTS_REGISTRY expose Riaz Ahmad Wattoo, SK Restaurant Dashboard pilot, and production /assets paths', () => {
  assert.equal(SITE_SETTINGS.contact.salesHead.name, 'Riaz Ahmad Wattoo');
  assert.equal(SITE_SETTINGS.contact.salesHead.whatsappNumber, '923009703738');
  assert.equal(SITE_SETTINGS.contact.salesHead.whatsappUrl, 'https://wa.me/923009703738');

  const pilotDomain = SITE_SETTINGS.ecosystemDomains.find(
    (d) => d.url === 'https://sk-developers.skos.cloud/restaurant/dashboard'
  );
  assert.ok(pilotDomain, 'SK Business OS Restaurant Dashboard pilot link must exist in ecosystemDomains');

  for (const project of PROJECTS_REGISTRY) {
    if (project.verifiedAssetUrl) {
      assert.ok(
        project.verifiedAssetUrl.startsWith('/assets/'),
        `Project ${project.slug} verifiedAssetUrl must be served from public /assets/: got ${project.verifiedAssetUrl}`
      );
    }
  }
});
