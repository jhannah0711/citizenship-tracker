import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { ref?: Ref<HTMLButtonElement> }) {
  return <button type="button" className={`button ${className}`} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>
}

export function PageHeader({ title, description }: { title: string; description: string }) {
  return <header className="page-header"><h1>{title}</h1><p>{description}</p></header>
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="empty-state"><p className="empty-title">{title}</p><p>{description}</p></div>
}

export function LoadingState({ children }: { children: ReactNode }) {
  return <p className="notice" role="status">{children}</p>
}

export function ErrorState({ children }: { children: ReactNode }) {
  return <p className="notice error" role="alert">{children}</p>
}
