import dynamic from 'next/dynamic';

const HQApp = dynamic(() => import('../components/HQApp'), { ssr: false });

export default function Page() {
  return <HQApp />;
}
