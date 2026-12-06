import { GitHubLogoIcon } from '@radix-ui/react-icons'
import { ShieldCheck } from 'lucide-react'
import { Button } from './ui/button'
import { DarkModeToggle } from './dark-mode-toggle'

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4 px-4 py-2 sm:px-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          <span className="text-lg font-bold tracking-tight">SecureGen</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="mr-2 hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] text-muted-foreground sm:inline-flex">
            <span className="h-[7px] w-[7px] rounded-full bg-primary" aria-hidden="true" />
            Runs locally in your browser
          </span>
          <Button asChild variant="ghost" size="icon" className="h-11 w-11">
            <a
              href="https://github.com/RickBr0wn/secure-gen"
              rel="noopener noreferrer"
              target="_blank"
              aria-label="Source code on GitHub"
            >
              <GitHubLogoIcon className="h-5 w-5" />
            </a>
          </Button>
          <DarkModeToggle />
        </div>
      </div>
    </header>
  )
}
