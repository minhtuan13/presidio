/**
 * Footer Component - Application footer
 */

import React from 'react'

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-900 text-gray-300 mt-12 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-3 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="font-semibold text-white mb-3">About</h3>
            <p className="text-sm text-gray-400">
              Presidio Vietnamese Data Filter - A production-ready solution for detecting
              and anonymizing sensitive Vietnamese data.
            </p>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-white mb-3">Features</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>✓ Detect sensitive entities</li>
              <li>✓ Multiple anonymization methods</li>
              <li>✓ Vietnamese language support</li>
              <li>✓ Real-time analysis</li>
            </ul>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-white mb-3">Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="http://localhost:8000/docs" target="_blank" rel="noopener noreferrer"
                   className="text-primary-400 hover:text-primary-300 transition">
                  API Documentation
                </a>
              </li>
              <li>
                <a href="http://localhost:8000/redoc" target="_blank" rel="noopener noreferrer"
                   className="text-primary-400 hover:text-primary-300 transition">
                  ReDoc
                </a>
              </li>
              <li>
                <a href="http://localhost:8000/health" target="_blank" rel="noopener noreferrer"
                   className="text-primary-400 hover:text-primary-300 transition">
                  Health Status
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex justify-between items-center text-sm text-gray-400">
            <p>&copy; {currentYear} Presidio Vietnamese Data Filter. All rights reserved.</p>
            <p>Made with ❤️ using Vite, React & TypeScript</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
