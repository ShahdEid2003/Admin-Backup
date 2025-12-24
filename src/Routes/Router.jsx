import { createBrowserRouter } from "react-router-dom";
import AdminLayout from "../Layouts/AdminLayout";
import Home from "../pages/home/Home";
import Grades from "../pages/grades/Grades";
import Semesters from "../pages/semesters/Semesters";
import Units from "../pages/units/Units";
import Stories from "../pages/stories/Stories";
import Videos from "../pages/videos/Videos";
import Excercises from "../pages/excrcises/Excercises";


const router = createBrowserRouter([
  {
    path: "/",

    element: <AdminLayout />,
  },
  {
    path: "/admin",

    element: <AdminLayout />,

    children: [
      {
        path: "home",
        element: <Home />,
      },
      {
        path: "grades",
        element: <Grades />,
      },
      {
        path: "semesters",
        element: <Semesters />,
      },
      {
        path: "units",
        element: <Units />,
      },

      {
        path: "stories",
        element: <Stories />,
      },
      {
        path: "videos",
        element: <Videos />,
      },
      {
        path: "exercises",
        element: <Excercises />,
      },

    ],
  },
]);

export default router;
