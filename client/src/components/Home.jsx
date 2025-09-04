import { Link } from "react-router-dom"
import logo from '../images/logo.JPG'

const Home = () => {
    return (
        <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-blue-100 via-white to-blue-200 p-4">
            <div className="flex flex-col items-center bg-white/80 rounded-3xl shadow-2xl p-8 w-full max-w-md">
                <div className="mb-6 flex items-center justify-center ">
                        <img className="object-contain w-[90px] h-[90px]" src={logo} alt="Logo" />     
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-blue-700 mb-4 text-center drop-shadow">
                  Bienvenue sur CourrierPro
                  </h1>
                <Link to={'/Form1'} className="inline-block px-8 py-1 rounded-full text-center bg-gradient-to-r 
                from-blue-30 to-blue-100 font-semibold text-lg shadow-lg hover:scale-105 hover:from-blue-600 hover:to-blue-80 
                transition-all duration-300 no-underline">
  <p className="text-gray-600 text-center mt-2 text-lg md:text-xl">
    Gérez vos courriers facilement.
  </p>
</Link>

            </div>
        </div>
    )
}
export default Home
