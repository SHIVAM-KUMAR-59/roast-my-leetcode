import { Github, Linkedin, Twitter, Mail } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="relative z-10 py-6 px-4 w-full mt-auto">
      <div className="max-w-4xl mx-auto">
        {/* Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-6"></div>

        <div className="text-center space-y-4">
          {/* Made with love text */}
          <p className="text-white/70 text-sm">
            Made with <span className="text-red-400 animate-pulse">♥</span> by{' '}
            <span className="font-semibold text-white">Shivam Kumar</span>
          </p>

          {/* Social Links */}
          <div className="flex items-center justify-center space-x-6">
            <a
              href="https://x.com/ShivamK75854391"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-blue-500/20 border border-white/10 hover:border-blue-500/30 transition-all duration-300 hover:scale-110"
              title="Twitter"
            >
              <Twitter
                size={16}
                className="text-white/70 group-hover:text-blue-400 transition-colors duration-300"
              />
            </a>

            <a
              href="https://www.linkedin.com/in/shivam-kumar-946614277/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-blue-600/20 border border-white/10 hover:border-blue-600/30 transition-all duration-300 hover:scale-110"
              title="LinkedIn"
            >
              <Linkedin
                size={16}
                className="text-white/70 group-hover:text-blue-500 transition-colors duration-300"
              />
            </a>

            <a
              href="https://github.com/SHIVAM-KUMAR-59/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-gray-700/20 border border-white/10 hover:border-gray-600/30 transition-all duration-300 hover:scale-110"
              title="GitHub"
            >
              <Github
                size={16}
                className="text-white/70 group-hover:text-white transition-colors duration-300"
              />
            </a>

            <a
              href="mailto:shivamkumardev01@gmail.com"
              className="group flex items-center justify-center w-10 h-10 rounded-lg bg-white/10 hover:bg-green-500/20 border border-white/10 hover:border-green-500/30 transition-all duration-300 hover:scale-110"
              title="Email"
            >
              <Mail
                size={16}
                className="text-white/70 group-hover:text-green-400 transition-colors duration-300"
              />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-white/50 text-xs">© 2025 All rights reserved</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
