'use client';

import Sidebar from './sidebar';

import Header from './header';

interface DashboardLayoutProps {
  children: React.ReactNode;
}


export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {


  return (

    <div className="dashboard-shell">


      <Sidebar />


      <div className="dashboard-content">


        <header />


        <main className="dashboard-main">

          {children}

        </main>


      </div>


      <style jsx>{`

        .dashboard-shell {

          min-height:100vh;

          display:flex;

          background:var(--background);

        }



        .dashboard-content {

          flex:1;

          min-width:0;

          display:flex;

          flex-direction:column;

        }



        .dashboard-main {

          flex:1;

          overflow:auto;

        }



        @media(max-width:900px){

          .dashboard-shell {

            display:block;

          }

        }


      `}</style>


    </div>

  );

}