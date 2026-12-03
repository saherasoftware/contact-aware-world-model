import './globals.css';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'ContactAware AI | CSE553',description:'Offline robotic intervention forecasting research'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
