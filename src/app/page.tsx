import AutomataEditor from '@/components/automata/AutomataEditor';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between">
      <AutomataEditor />
    </main>
  );
}