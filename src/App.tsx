import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import NotFound from './components/NotFound';
import Home from './screens/Home';
import VerifyStart from './screens/VerifyStart';
import Intro from './screens/Intro';
import Checklist from './screens/Checklist';
import Rating from './screens/Rating';
import Report from './screens/Report';
import Reminder from './screens/Reminder';
import Close, { Done } from './screens/Close';
import { ServiceList, ServiceDetails, Slot } from './screens/BookFlow';
import { AddressScreen, Summary, Booked, BookingDetail, InProgress } from './screens/BookFlow2';
import { Bookings, Reminders, Account } from './screens/Tabs';
import { Welcome, SignUp, Otp } from './screens/Auth';
import EditReport from './screens/EditReport';

const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/welcome', element: <Welcome /> },
      { path: '/signup', element: <SignUp /> },
      { path: '/otp', element: <Otp /> },
      { path: '/', element: <Home /> },
      { path: '/bookings', element: <Bookings /> },
      { path: '/reminders', element: <Reminders /> },
      { path: '/account', element: <Account /> },
      // Main booking journey (demo)
      { path: '/c/:catId', element: <ServiceList /> },
      { path: '/s/:serviceId', element: <ServiceDetails /> },
      { path: '/book/slot', element: <Slot /> },
      { path: '/book/address', element: <AddressScreen /> },
      { path: '/book/summary', element: <Summary /> },
      { path: '/booked/:id', element: <Booked /> },
      { path: '/booking/:id', element: <BookingDetail /> },
      { path: '/booking/:id/live', element: <InProgress /> },
      // Secondary entry: verify a service you already had
      { path: '/verify', element: <VerifyStart /> },
      // Walk-through (both paths)
      { path: '/v/:id/intro', element: <Intro /> },
      { path: '/v/:id/check', element: <Checklist /> },
      { path: '/v/:id/rate', element: <Rating /> },
      { path: '/v/:id/review', element: <Report mode="review" /> },
      { path: '/v/:id/report', element: <Report /> },
      { path: '/v/:id/edit', element: <EditReport /> },
      { path: '/v/:id/reminder', element: <Reminder /> },
      { path: '/v/:id/close', element: <Close /> },
      { path: '/v/:id/done', element: <Done /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
