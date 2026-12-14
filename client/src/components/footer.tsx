export function Footer({ name, brand }: { name: string; brand: string }) {
  return (
    <footer className="max-w-md pb-16 text-sm leading-relaxed text-mist-500 sm:pb-0">
      <p>
        Code is the conversation
        
      </p>
      <p className="mt-2">© {new Date().getFullYear()} {name}</p>
    </footer>
  );
}
