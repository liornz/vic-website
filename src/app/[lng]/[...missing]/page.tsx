import { notFound } from 'next/navigation';

// Any URL under /en or /es that matches no route: render [lng]/not-found inside the site layout.
export default function CatchAll() {
  notFound();
}
