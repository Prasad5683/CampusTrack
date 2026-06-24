import { Link } from 'react-router-dom';
import { HiAcademicCap } from 'react-icons/hi';
import { FiGithub, FiTwitter, FiLinkedin, FiMail, FiArrowRight } from 'react-icons/fi';

const QUICK_LINKS = [
  { label: 'Lost Items',   href: '/items/lost'        },
  { label: 'Found Items',  href: '/items/found'       },
  { label: 'Report Item',  href: '/dashboard/upload'  },
  { label: 'My Claims',    href: '/dashboard/claims'  },
];

const SUPPORT_LINKS = ['Help Center', 'Privacy Policy', 'Terms of Service', 'Contact Us'];

const Footer = () => (
  <footer className="bg-gray-950 text-gray-400">

    {/* ── Main grid ── */}
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand col (spans 2 on lg) */}
        <div className="sm:col-span-2">
          <Link to="/" className="flex items-center gap-2.5 mb-5 group w-fit">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600 to-violet-600
                            flex items-center justify-center shadow-glow
                            group-hover:scale-105 transition-transform">
              <HiAcademicCap className="text-white text-xl" />
            </div>
            <span className="font-bold text-lg text-white">CampusFind</span>
          </Link>

          <p className="text-sm leading-relaxed max-w-xs mb-6">
            Helping students and staff reunite with their lost belongings through
            a smart, secure, and community-driven platform.
          </p>

          {/* Social icons */}
          <div className="flex items-center gap-3">
            {[
              { Icon: FiGithub,   href: '#', label: 'GitHub'   },
              { Icon: FiTwitter,  href: '#', label: 'Twitter'  },
              { Icon: FiLinkedin, href: '#', label: 'LinkedIn' },
              { Icon: FiMail,     href: '#', label: 'Email'    },
            ].map(({ Icon, href, label }) => (
              <a key={label} href={href} aria-label={label}
                 className="w-9 h-9 rounded-xl bg-gray-800 flex items-center justify-center
                            text-gray-400 hover:text-white hover:bg-primary-600
                            transition-all duration-200">
                <Icon className="text-base" />
              </a>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Quick Links</h4>
          <ul className="space-y-2.5">
            {QUICK_LINKS.map(link => (
              <li key={link.href}>
                <Link to={link.href}
                      className="text-sm hover:text-white hover:translate-x-0.5
                                 transition-all duration-150 flex items-center gap-1.5 group">
                  <FiArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Support */}
        <div>
          <h4 className="text-sm font-semibold text-white mb-4">Support</h4>
          <ul className="space-y-2.5">
            {SUPPORT_LINKS.map(item => (
              <li key={item}>
                <a href="#"
                   className="text-sm hover:text-white hover:translate-x-0.5
                              transition-all duration-150 flex items-center gap-1.5 group">
                  <FiArrowRight className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    {/* ── Bottom bar ── */}
    <div className="border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5
                      flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-gray-600">
          © {new Date().getFullYear()} CampusFind. Built with ❤️ for students.
        </p>
        <p className="text-xs text-gray-600">
          Powered by Spring Boot &amp; React
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
