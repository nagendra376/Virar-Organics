import Link from 'next/link'

const links = [
  { href: '/admin', name: 'Dashboard' },
  { href: '/admin/products', name: 'Products' },
  { href: '/admin/orders', name: 'Orders' },
  { href: '/staff/leads', name: 'Leads' },
]

export default function AdminNav({ current }: { current: string }) {
  return (
    <nav aria-label="Admin" className="mb-6 flex flex-wrap gap-4 text-sm">
      {links.map(link => (
        <Link key={link.href} href={link.href} aria-current={link.href === current ? 'page' : undefined}
          className={link.href === current ? 'font-semibold text-green-900' : 'font-medium'}>
          {link.name}
        </Link>
      ))}
    </nav>
  )
}
