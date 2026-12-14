import './globals.css';
export const metadata={title:'Natural Pharmacy — Members Area'};
export default function Layout({children}){
 return(<html lang="en"><head>
 <link rel="preconnect" href="https://fonts.googleapis.com"/>
 <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
 <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Source+Sans+3:wght@400;600;700;800&display=swap" rel="stylesheet"/>
 </head><body>{children}</body></html>);}
