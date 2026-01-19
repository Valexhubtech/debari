"use client"

import { Button } from "@/components/ui/button"

interface AdminHeaderProps {
  title: string
  description?: string | React.ReactNode
  action?: {
    label: string
    onClick: () => void
  }
  children?: React.ReactNode
}

export function AdminHeader({ title, description, action, children }: AdminHeaderProps) {
  return (
    <div className="bg-white border-b">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            {description && (
              <div className="text-gray-600 mt-1">{description}</div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {children}
            {action && (
              <Button onClick={action.onClick}>
                {action.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}