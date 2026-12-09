import { ContactFormData } from '../src/pages/InputFormDemoPage';

/**
 * Builds a fresh, valid contact-form payload for the Input Form Submit
 * test. Keeping this in one place avoids repeating the same literals in
 * every spec that needs a complete form.
 */
export function buildValidContactFormData(overrides: Partial<ContactFormData> = {}): ContactFormData {
  const unique = Date.now();

  return {
    name: 'Jordan Blake',
    email: `jordan.blake.${unique}@example.com`,
    password: 'P@ssw0rd!2345',
    company: 'Acme Quality Engineering',
    website: 'https://www.acme-example.com',
    countryLabel: 'United States',
    city: 'New York',
    addressLine1: '123 Market Street',
    addressLine2: 'Suite 400',
    state: 'New York',
    zip: '10001',
    ...overrides,
  };
}
