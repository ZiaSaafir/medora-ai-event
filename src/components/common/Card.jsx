function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-card border border-border bg-surface shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  )
}

function CardTitle({ children, className = '', ...props }) {
  return (
    <h2 className={`font-semibold text-foreground ${className}`} {...props}>
      {children}
    </h2>
  )
}

function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={`text-sm leading-6 text-muted ${className}`} {...props}>
      {children}
    </p>
  )
}

function CardContent({ children, className = '', ...props }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  )
}

function CardFooter({ children, className = '', ...props }) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  )
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle }
