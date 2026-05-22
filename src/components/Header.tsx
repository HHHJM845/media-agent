import { ReactNode } from 'react';
import { Bell, HelpCircle } from 'lucide-react';

interface HeaderProps {
  leftContent?: ReactNode;
  rightContent?: ReactNode;
}

export function Header({ leftContent, rightContent }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex justify-between items-center w-full px-lg h-16 bg-surface-container-lowest border-b border-outline-variant shrink-0">
      <div className="flex items-center gap-md">
        {leftContent}
      </div>
      <div className="flex items-center gap-lg">
        {rightContent}
        <div className="flex items-center gap-md">
          <button className="text-on-surface-variant hover:bg-surface-container p-2 rounded transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <button className="text-on-surface-variant hover:bg-surface-container p-2 rounded transition-colors">
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-sm cursor-pointer active:opacity-80">
          <img 
            alt="User avatar" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDGM49d04cwaCS2vDgvUELjd5plXIzAPEaXdnzhqUHPH4_4wtOUoxpaADDqKg97ni0w4AqQ17l2rWdFdwbUETk4N8rC7AhuzaU-GHsSGhq9LoocYEqVT5_iX0T99Msu0kwS1b6UxnCYr0--RHD0lPLkrXNIFCTgAYDHxOHS5wjhZvaqmVpv3ekJw88MzVscmsQmes6L87-UbID9ufqAXZolxA3wDkifjVOKfg78_bxBJMw4a7h2Q3DXOhmas4FkqUqUmyIbwiXBa3g" 
            className="w-8 h-8 rounded-full border border-outline-variant object-cover" 
          />
        </div>
      </div>
    </header>
  );
}
