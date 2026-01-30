import React from 'react';

const PrivacyPolicy = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h1 className="text-3xl font-bold leading-tight text-gray-900 mb-2">Privacy Policy</h1>
                    <p className="text-sm text-gray-500 mb-6">
                        Effective Date: 1 January 2026<br />
                        Last Updated: 27 December 2025
                    </p>

                    <div className="prose prose-blue max-w-none text-gray-700 space-y-6">
                        <p>
                            Credence AEC Innovations (“Company”, “we”, “us”, or “our”) is committed to protecting the privacy, confidentiality, and security of personal and organizational data. This Privacy Policy explains how information is collected, used, stored, processed, and protected when users access or use the Credence AEC Innovations HRMS Software (“HRMS”, “Platform”, or “Service”).
                        </p>
                        <p>
                            By accessing or using our HRMS platform, you agree to the practices described in this Privacy Policy.
                        </p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Information We Collect</h2>

                        <h3 className="text-lg font-medium text-gray-900 mt-4 mb-2">1.1 Personal Information</h3>
                        <p>We may collect the following information from employees, HR users, administrators, and authorized users:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Full name</li>
                            <li>Employee ID</li>
                            <li>Email address</li>
                            <li>Phone number</li>
                            <li>Date of birth</li>
                            <li>Address</li>
                            <li>Emergency contact details</li>
                            <li>Government-issued identification (if required by company policy)</li>
                            <li>Login credentials (encrypted)</li>
                        </ul>

                        <h3 className="text-lg font-medium text-gray-900 mt-4 mb-2">1.2 Employment & HR Data</h3>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Job title, department, reporting manager</li>
                            <li>Attendance records (Punch-in / Punch-out)</li>
                            <li>Leave balances and leave history</li>
                            <li>Payroll, salary structure, and benefits information</li>
                            <li>Performance data and appraisal records</li>
                            <li>Documents uploaded by employees or HR (offer letters, IDs, certificates)</li>
                        </ul>

                        <h3 className="text-lg font-medium text-gray-900 mt-4 mb-2">1.3 Technical & Usage Data</h3>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>IP address</li>
                            <li>Device type and browser information</li>
                            <li>Login activity and timestamps</li>
                            <li>System usage logs for security and audit purposes</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. How We Use the Information</h2>
                        <p>We use collected information for the following purposes:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>To operate and manage HRMS functionalities</li>
                            <li>To authenticate users and control access</li>
                            <li>To process payroll, attendance, and leave management</li>
                            <li>To comply with employment, tax, and labor regulations</li>
                            <li>To generate internal reports and analytics</li>
                            <li>To ensure system security and prevent unauthorized access</li>
                            <li>To improve platform performance and user experience</li>
                        </ul>
                        <p className="font-medium mt-2">We do not sell, rent, or trade personal data to third parties.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Data Storage & Security</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>All data is stored on secure servers with restricted access</li>
                            <li>Passwords are encrypted using industry-standard encryption techniques</li>
                            <li>Role-based access control ensures users see only authorized information</li>
                            <li>Regular security reviews and backups are performed</li>
                            <li>Data access is logged and monitored to prevent misuse</li>
                        </ul>
                        <p className="mt-2 text-sm italic">Despite best practices, no system is 100% secure. Users are advised to maintain confidentiality of login credentials.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Data Sharing & Disclosure</h2>
                        <p>We may share data only:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>With authorized internal personnel (HR, Admin, Management)</li>
                            <li>When required by law, regulation, or legal process</li>
                            <li>With trusted service providers strictly for system operations (under confidentiality agreements)</li>
                        </ul>
                        <p className="mt-2">No personal data is shared without a legitimate business or legal purpose.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Data Retention</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Employee data is retained as long as required for employment, legal, or statutory obligations</li>
                            <li>Upon employee exit, data may be archived or anonymized as per company policy</li>
                            <li>Users may request data correction through HR/Admin channels</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. User Rights</h2>
                        <p>Users have the right to:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Access their personal data</li>
                            <li>Request correction of inaccurate information</li>
                            <li>Request deletion (subject to legal and organizational requirements)</li>
                            <li>Raise privacy-related concerns with HR or system administrators</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Cookies & Tracking</h2>
                        <p>The HRMS platform may use session cookies strictly for:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>User authentication</li>
                            <li>System performance</li>
                            <li>Security purposes</li>
                        </ul>
                        <p className="mt-2">No third-party advertising or tracking cookies are used.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Policy Updates</h2>
                        <p>Credence AEC Innovations reserves the right to update this Privacy Policy from time to time. Updated versions will be published within the HRMS platform.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Contact Information</h2>
                        <p>For privacy-related concerns, contact:</p>
                        <p className="font-medium">📧 info@credaec.com</p>
                        <p className="mt-2">🏢 Credence AEC Innovations Pvt. Ltd.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
