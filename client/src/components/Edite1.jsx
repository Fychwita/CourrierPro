import { Link, useNavigate, useParams, Navigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faRemove, faUser, faInbox, faHistory } from "@fortawesome/free-solid-svg-icons";
import React, { useState, useEffect } from "react";
import axios from "axios";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { abbreviateDepartement } from "./departements";

const Edite = () => {
  const [reference, setReference] = useState("");
  const [dateDeReception, setDateDeReception] = useState("");
  const [dateDajout, setDateDajout] = useState("");
  const [fichier, setFichier] = useState(null);
  const [objet, setObjet] = useState("");
  const [fichierUrl, setFichierUrl] = useState("");
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    getProductDetail();
  }, []);

  let user = null;
  let userDepartement = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
    userDepartement = user && user.fonction ? user.fonction : null;
  } catch (e) {
    userDepartement = null;
  }
  if (!userDepartement) {
    return <Navigate to="/Form1" replace />;
  }

  const getProductDetail = async () => {
    try {
      let result = await fetch(`http://localhost:5000/product/${params.id}`);
      result = await result.json();
      if (result.fichier && result.fichier.filename) {
        setFichierUrl(`http://localhost:5000/files/${result.fichier.filename}`);
      }
      setReference(result.reference);
      setDateDeReception(result.dateDeReception);
      setDateDajout(result.dateDajout);
      setObjet(result.objet);
    } catch (error) {
      console.error("Erreur lors de la récupération des détails du produit:", error);
    }
  };

  const updateProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("reference", reference);
    formData.append("dateDeReception", dateDeReception);
    formData.append("dateDajout", dateDajout);
    formData.append("ExpedDest", userDepartement); // Automatique, non éditable
    formData.append("objet", objet);
    if (fichier) {
      formData.append("fichier", fichier);
    }
    try {
      await axios.put(
        `http://localhost:5000/product/${params.id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      navigate("/Table2");
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
    } catch (e) {
      // localStorage inaccessible, on ignore
    }
    navigate("/Form1", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white/90 shadow-lg flex flex-col items-center md:items-start p-4 gap-0 md:gap-8 md:rounded-r-3xl z-10">
        {/* Logos */}
        <div className="flex flex-col items-center gap-2 pt-0 pb-4 md:pt-0 md:pb-8">
          <img src={logos} alt="Logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
          <img src={logo2} alt="Logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
        </div>
        {/* Liens de navigation */}
        <nav className="flex flex-col gap-4 w-auto md:w-full mt-4 md:mt-8 items-center md:items-start">
          <a
            href="/Table2"
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all duration-200 text-base uppercase
              ${["/Table2", "/"].includes(location.pathname)
                ? "bg-gradient-to-r from-blue-300 to-blue-500 text-blue-900 scale-105"
                : "bg-white text-blue-700"}
            `}
          >
            <FontAwesomeIcon icon={faUser} className="text-blue-700 text-lg" />
            {abbreviateDepartement(userDepartement)}
          </a>
          <Link
            to="/Boite"
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all duration-200 text-base uppercase
              ${location.pathname === "/Boite"
                ? "bg-gradient-to-r from-blue-300 to-blue-500 text-blue-900 scale-105"
                : "bg-white text-blue-700"}
            `}
          >
            <FontAwesomeIcon icon={faInbox} className="text-blue-700 text-lg" />
            BOITE DE RECEPTION
          </Link>
          <Link
            to="/Historique"
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold shadow-md transition-all duration-200 text-base uppercase
              ${location.pathname === "/Historique"
                ? "bg-gradient-to-r from-blue-300 to-blue-500 text-blue-900 scale-105"
                : "bg-white text-blue-700"}
            `}
          >
            <FontAwesomeIcon icon={faHistory} className="text-blue-700 text-lg" />
            HISTORIQUE
          </Link>
        </nav>
        <button
          className="mt-8 px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow hover:from-blue-500 hover:to-blue-800 transition-all"
          onClick={handleLogout}
        >
          Déconnexion
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col p-4 md:p-8 items-center justify-center">
        <div className="w-full max-w-xl bg-white/90 rounded-3xl shadow-2xl p-8 flex flex-col gap-6">
          <h1 className="text-2xl md:text-3xl font-extrabold text-blue-700 mb-2 text-center">Éditer un courrier</h1>
          <form className="flex flex-col gap-4" onSubmit={updateProduct}>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex flex-col gap-2">
                <label htmlFor="reference" className="font-semibold text-blue-700">Référence</label>
                <input
                  type="text"
                  id="reference"
                  name="reference"
                  className="px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <label className="font-semibold text-blue-700">Département</label>
                <input
                  type="text"
                  value={userDepartement}
                  disabled
                  className="px-4 py-3 rounded-lg border border-blue-200 bg-gray-100 text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex flex-col gap-2">
                <label htmlFor="dateDeReception" className="font-semibold text-blue-700">Date de réception</label>
                <input
                  type="date"
                  id="dateDeReception"
                  name="dateDeReception"
                  className="px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                  value={dateDeReception}
                  onChange={(e) => setDateDeReception(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1 flex flex-col gap-2">
                <label htmlFor="dateDajout" className="font-semibold text-blue-700">Date d'ajout</label>
                <input
                  type="date"
                  id="dateDajout"
                  name="dateDajout"
                  className="px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                  value={dateDajout}
                  onChange={(e) => setDateDajout(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="objet" className="font-semibold text-blue-700">Objet</label>
              <input
                type="text"
                id="objet"
                name="objet"
                className="px-4 py-3 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80"
                value={objet}
                onChange={(e) => setObjet(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="fichier" className="font-semibold text-blue-700">Fichier (PDF, DOC, DOCX)</label>
              {fichierUrl && (
                <a
                  href={fichierUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="text-blue-500 underline mb-2"
                >
                  Voir le fichier actuel
                </a>
              )}
              <input
                type="file"
                id="fichier"
                name="fichier"
                accept=".pdf, .doc, .docx"
                className="px-4 py-3 rounded-lg border border-blue-200 bg-white/80 text-gray-700"
                onChange={(e) => setFichier(e.target.files[0])}
              />
            </div>
            <div className="flex flex-row gap-4 justify-between mt-4">
              <Link to="/Table2" className="flex-1">
                <button type="button" className="w-full py-3 rounded-full bg-gray-300 text-gray-700 font-semibold shadow hover:bg-gray-400 transition-all flex items-center justify-center gap-2">
                  <FontAwesomeIcon icon={faRemove} /> Annuler
                </button>
              </Link>
              <button type="submit" className="flex-1 py-3 rounded-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-semibold shadow-lg hover:scale-105 hover:from-blue-600 hover:to-blue-800 transition-all flex items-center justify-center gap-2">
                <FontAwesomeIcon icon={faCheck} /> Enregistrer
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Edite;

