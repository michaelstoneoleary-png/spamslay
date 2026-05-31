import { Link } from 'react-router-dom';

const BROKER_EXAMPLES = [
  'Whitepages', 'Spokeo', 'BeenVerified', 'Intelius',
  'Radaris', 'TruthFinder', 'Acxiom', 'Equifax (marketing)',
];

export default function Home() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Your data is everywhere.<br />
          <span className="text-brand-600">We take it back.</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Spamslay automatically removes your personal information from data brokers,
          people-search sites, and spam lists — so you don't have to.
        </p>
        <div className="flex justify-center gap-4">
          <Link
            to="/signup"
            className="bg-brand-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-brand-700 transition-colors"
          >
            Start for Free
          </Link>
          <Link
            to="/how-it-works"
            className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg hover:bg-gray-50 transition-colors"
          >
            How it works
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-3">No credit card required during beta</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-16">
        {[
          {
            icon: '🔍',
            title: 'We find your data',
            desc: 'We scan 50+ data brokers that profit from selling your personal information.',
          },
          {
            icon: '📤',
            title: 'We submit removals',
            desc: 'Automated opt-out requests sent to every broker on your behalf, with evidence captured.',
          },
          {
            icon: '🔄',
            title: 'We keep watch',
            desc: 'Data brokers re-list you over time. We monitor and re-submit as needed.',
          },
        ].map((feature) => (
          <div key={feature.title} className="text-center p-6 bg-white rounded-xl border border-gray-200">
            <div className="text-4xl mb-3">{feature.icon}</div>
            <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
            <p className="text-gray-600 text-sm">{feature.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8 mb-16">
        <h2 className="text-2xl font-bold text-center mb-6">Brokers we target</h2>
        <div className="flex flex-wrap justify-center gap-3">
          {BROKER_EXAMPLES.map((b) => (
            <span key={b} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full text-sm">
              {b}
            </span>
          ))}
          <span className="bg-brand-100 text-brand-700 px-3 py-1.5 rounded-full text-sm font-medium">
            + 40 more
          </span>
        </div>
      </div>

      <div className="text-center">
        <div className="inline-flex flex-col items-center gap-2 bg-brand-50 border border-brand-200 rounded-xl p-8">
          <p className="text-2xl font-bold text-brand-900">Free during beta</p>
          <p className="text-brand-700">Then just $4.99/month — cancel anytime</p>
          <Link
            to="/signup"
            className="mt-2 bg-brand-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-brand-700 transition-colors"
          >
            Join the beta
          </Link>
        </div>
      </div>
    </div>
  );
}
