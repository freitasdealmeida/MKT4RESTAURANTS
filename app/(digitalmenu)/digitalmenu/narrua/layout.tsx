import VisitTracker from './visit-tracker';

export default function NarruaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <VisitTracker />
    </>
  );
}
