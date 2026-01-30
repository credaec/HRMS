import React from 'react';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h1 className="text-3xl font-bold leading-tight text-gray-900 mb-2">Terms of Service</h1>
                    <p className="text-sm text-gray-500 mb-6">
                        Effective Date: 1 January 2026<br />
                        Last Updated: 27 December 2025
                    </p>

                    <div className="prose prose-blue max-w-none text-gray-700 space-y-6">
                        <p>
                            These Terms of Service (“Terms”) govern access to and use of the Credence AEC Innovations HRMS Software. By accessing or using the platform, you agree to be bound by these Terms.
                        </p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Acceptance of Terms</h2>
                        <p>
                            Access to the HRMS platform is permitted only to authorized employees, HR personnel, managers, and administrators of Credence AEC Innovations or its clients. Unauthorized use is strictly prohibited.
                        </p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. User Roles & Responsibilities</h2>
                        <p>Users must:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Use the system only for official business purposes</li>
                            <li>Provide accurate and truthful information</li>
                            <li>Maintain confidentiality of login credentials</li>
                            <li>Follow company policies and applicable laws</li>
                        </ul>
                        <p className="mt-2 text-red-600">Any misuse, falsification of records, or unauthorized access may result in disciplinary action.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Access Control</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Access is role-based (Employee, HR, Manager, Admin)</li>
                            <li>The Company reserves the right to modify, suspend, or revoke access at any time</li>
                            <li>Login credentials are non-transferable</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Acceptable Use Policy</h2>
                        <p>Users must not:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Attempt to breach system security</li>
                            <li>Upload malicious code or viruses</li>
                            <li>Access data beyond their authorization</li>
                            <li>Modify or manipulate attendance, payroll, or records unlawfully</li>
                            <li>Use the system for illegal or non-business activities</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Data Accuracy & Responsibility</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Employees are responsible for maintaining accurate personal information</li>
                            <li>HR/Admin users are responsible for correct data configuration</li>
                            <li>Credence AEC Innovations is not liable for errors arising from incorrect user input</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Intellectual Property</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>All software, UI, design, workflows, and content belong to Credence AEC Innovations</li>
                            <li>Users are granted a limited, non-exclusive, non-transferable right to use the platform</li>
                            <li>Reverse engineering, copying, or resale is strictly prohibited</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. System Availability</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>The Company strives for high system availability but does not guarantee uninterrupted access</li>
                            <li>Maintenance, updates, or technical issues may cause temporary downtime</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Limitation of Liability</h2>
                        <p>Credence AEC Innovations shall not be liable for:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Data loss due to user negligence</li>
                            <li>Indirect, incidental, or consequential damages</li>
                            <li>Downtime caused by external factors (internet, hosting, force majeure)</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Termination</h2>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>User access may be terminated upon employment separation</li>
                            <li>Violation of these Terms may lead to immediate suspension or termination of access</li>
                        </ul>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">10. Governing Law</h2>
                        <p>These Terms shall be governed by and interpreted in accordance with the laws of India.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">11. Modifications to Terms</h2>
                        <p>Credence AEC Innovations reserves the right to update these Terms at any time. Continued use of the platform constitutes acceptance of revised Terms.</p>

                        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">12. Contact Information</h2>
                        <p>For questions related to these Terms:</p>
                        <p className="font-medium">📧 info@credaec.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
