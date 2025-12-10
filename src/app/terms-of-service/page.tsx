import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service - Hits Towing Manager',
  description: 'Terms of Service for Hits Towing Manager application',
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Terms of Service
          </h1>
          
          <div className="prose prose-lg max-w-none dark:prose-invert">
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              <strong>Last updated:</strong> {new Date().toLocaleDateString()}
            </p>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                1. Acceptance of Terms
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                By accessing and using Hits Towing Manager ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                2. Description of Service
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Hits Towing Manager is a comprehensive parking management system that provides tow companies with tools to manage parking violations, tow requests, and related services. The service includes but is not limited to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 dark:text-gray-300 mb-4">
                <li>Tow request management and tracking</li>
                <li>Parking violation documentation</li>
                <li>Customer communication tools</li>
                <li>Billing and payment processing</li>
                <li>Reporting and analytics</li>
                <li>Mobile application access</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                3. Subscription and Billing
              </h2>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 mb-4">
                <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
                  Automatic Monthly Billing
                </h3>
                <p className="text-yellow-700 dark:text-yellow-300">
                  <strong>IMPORTANT:</strong> By subscribing to our service, you agree to automatic monthly billing. 
                  We will automatically charge your payment method on a monthly basis for your subscription fee 
                  unless you cancel your subscription before the next billing cycle. You can cancel your 
                  subscription at any time through your account dashboard.
                </p>
              </div>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Subscription fees are billed in advance on a monthly basis. All fees are non-refundable except as required by law. 
                We reserve the right to change our pricing with 30 days' notice to existing subscribers.
              </p>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                If payment fails, we may suspend or terminate your access to the service. You are responsible for 
                maintaining current payment information and ensuring sufficient funds are available.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                4. User Accounts
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                You are responsible for maintaining the confidentiality of your account credentials and for all 
                activities that occur under your account. You agree to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 dark:text-gray-300 mb-4">
                <li>Provide accurate and complete information when creating your account</li>
                <li>Keep your login credentials secure and confidential</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
                <li>Be responsible for all activities under your account</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                5. Acceptable Use
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                You agree to use the service only for lawful purposes and in accordance with these terms. You agree not to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 dark:text-gray-300 mb-4">
                <li>Use the service for any illegal or unauthorized purpose</li>
                <li>Violate any laws in your jurisdiction</li>
                <li>Transmit any harmful or malicious code</li>
                <li>Attempt to gain unauthorized access to any part of the service</li>
                <li>Interfere with or disrupt the service or servers</li>
                <li>Use the service to harass, abuse, or harm others</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                6. Data and Privacy
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your 
                information when you use our service. By using our service, you agree to the collection and use 
                of information in accordance with our Privacy Policy.
              </p>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                You retain ownership of your data. We may use aggregated, anonymized data to improve our services.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                7. Intellectual Property
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                The service and its original content, features, and functionality are owned by Hits Towing Manager 
                and are protected by international copyright, trademark, patent, trade secret, and other intellectual 
                property laws.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                8. Termination
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                We may terminate or suspend your account and access to the service immediately, without prior notice 
                or liability, for any reason whatsoever, including without limitation if you breach the terms.
              </p>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                You may cancel your subscription at any time through your account dashboard. Upon termination, 
                your right to use the service will cease immediately.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                9. Disclaimers
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                The service is provided on an "AS IS" and "AS AVAILABLE" basis. We make no warranties, expressed or 
                implied, and hereby disclaim and negate all other warranties including, without limitation, implied 
                warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement 
                of intellectual property or other violation of rights.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                10. Limitation of Liability
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                In no event shall Hits Towing Manager, nor its directors, employees, partners, agents, suppliers, 
                or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, 
                including without limitation, loss of profits, data, use, goodwill, or other intangible losses, 
                resulting from your use of the service.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                11. Governing Law
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                These terms shall be interpreted and governed by the laws of the jurisdiction in which Hit Parking 
                Manager operates, without regard to its conflict of law provisions.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                12. Changes to Terms
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                We reserve the right, at our sole discretion, to modify or replace these terms at any time. 
                If a revision is material, we will try to provide at least 30 days' notice prior to any new 
                terms taking effect.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                13. Contact Information
              </h2>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                If you have any questions about these Terms of Service, please contact us at:
              </p>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <p className="text-gray-700 dark:text-gray-300">
                  <strong>Email:</strong> legal@hitparkingmanager.com<br />
                  <strong>Phone:</strong> 1-800-HIT-PARK<br />
                  <strong>Address:</strong> 123 Parking Management St, City, State 12345
                </p>
              </div>
            </section>

            <div className="border-t border-gray-200 dark:border-gray-600 pt-8 mt-8">
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                By using Hits Towing Manager, you acknowledge that you have read and understood these Terms of Service 
                and agree to be bound by them.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
