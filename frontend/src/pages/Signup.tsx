import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '../lib/api';

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY','DC',
];

export default function Signup() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    consent_privacy: false,
    consent_terms: false,
    consent_ccpa: false,
    consent_dnc: false,
  });

  const field = (name: keyof typeof form) => ({
    value: form[name] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  const checkbox = (name: keyof typeof form) => ({
    checked: form[name] as boolean,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.checked })),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.consent_privacy || !form.consent_terms) {
      setError('You must agree to the Privacy Policy and Terms of Service.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await authApi.signup(form);
      qc.setQueryData(['me'], res.data);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } }).response?.data?.error ??
        'Signup failed. Please try again.';
      setError(typeof msg === 'string' ? msg : 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold mb-2">Create your account</h1>
      <p className="text-gray-600 mb-8">
        Free during beta &mdash; we'll start removing your data right away.
      </p>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">First name</span>
            <input
              required
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              {...field('first_name')}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Last name</span>
            <input
              required
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              {...field('last_name')}
            />
          </label>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Email address</span>
          <input
            type="email"
            required
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            {...field('email')}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Password</span>
          <input
            type="password"
            required
            minLength={8}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            {...field('password')}
          />
          <p className="text-xs text-gray-500 mt-1">At least 8 characters</p>
        </label>

        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">
            Home address <span className="font-normal text-gray-500">(used for broker lookups)</span>
          </p>
          <div className="space-y-3">
            <input
              required
              placeholder="Address line 1"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              {...field('address_line1')}
            />
            <input
              placeholder="Address line 2 (optional)"
              className="block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              {...field('address_line2')}
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                required
                placeholder="City"
                className="col-span-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
                {...field('city')}
              />
              <select
                required
                className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white"
                {...field('state')}
              >
                <option value="">State</option>
                {US_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                required
                placeholder="ZIP"
                maxLength={10}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                {...field('zip')}
              />
            </div>
          </div>
        </div>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Phone number <span className="font-normal text-gray-500">(optional)</span></span>
          <input
            type="tel"
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
            {...field('phone')}
          />
        </label>

        <div className="border-t pt-4 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Consent</p>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5" required {...checkbox('consent_privacy')} />
            <span className="text-sm text-gray-700">
              I have read and agree to the{' '}
              <Link to="/privacy" className="text-brand-600 underline" target="_blank">Privacy Policy</Link>
              . <span className="text-red-500">*</span>
            </span>
          </label>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5" required {...checkbox('consent_terms')} />
            <span className="text-sm text-gray-700">
              I have read and agree to the{' '}
              <Link to="/terms" className="text-brand-600 underline" target="_blank">Terms of Service</Link>
              . <span className="text-red-500">*</span>
            </span>
          </label>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5" {...checkbox('consent_ccpa')} />
            <span className="text-sm text-gray-700">
              I authorize Spamslay to submit data deletion requests on my behalf under the California Consumer Privacy Act (CCPA) and applicable state privacy laws.
            </span>
          </label>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-0.5" {...checkbox('consent_dnc')} />
            <span className="text-sm text-gray-700">
              Enroll my phone number on the National Do Not Call Registry (free).
            </span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-600 text-white py-3 rounded-lg font-semibold hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Creating account...' : 'Create account & start removal'}
        </button>

        <p className="text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 hover:underline">Log in</Link>
        </p>
      </form>
    </div>
  );
}
