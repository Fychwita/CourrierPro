import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faEdit,
  faTrashAlt,
  faAdd,
  faBell,
} from "@fortawesome/free-solid-svg-icons";
import Affecter from "./Affecter";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { faUser, faInbox } from "@fortawesome/free-solid-svg-icons";

const DEPARTEMENTS = [
  "Ressources Humaines",
  "Informatique",
  "Finances",
  "Communication",
  "Logistique",
  "Juridique",
  "Direction Générale",
  "Autre"
];

const Table2 = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAffectModal, setShowAffectModal] = useState(false);
  const [affectProductId, setAffectProductId] = useState(null);
  const [loadingAffect, setLoadingAffect] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || '{}');
  const userDepartement = user.fonction || "Ressources Humaines";
  const location = useLocation();

  useEffect(() => {
    getProducts();
    fetchNotifCount();
  }, []);

  const fetchNotifCount = async () => {
    try {
      const response = await fetch(`http://localhost:5000/notifications?departement=${encodeURIComponent(userDepartement)}`);
      const data = await response.json();
      setNotifCount(data.count || 0);
    } catch (error) {
      setNotifCount(0);
    }
  };

  const getProducts = async () => {
    let result = await fetch(`http://localhost:5000/products?departement=${encodeURIComponent(userDepartement)}`);
    result = await result.json();
    if (Array.isArray(result)) {
      setProducts(result.filter(item => item.ExpedDest === userDepartement && item.Expediteur === userDepartement));
    } else {
      setProducts([]);
    }
  };

  const searchHandle = async (event) => {
    let key = event.target.value;
    if (key) {
      let result = await fetch(`http://localhost:5000/search/${key}`);
      result = await result.json();
      setProducts(
        Array.isArray(result)
          ? result.filter(
              item => item.ExpedDest === userDepartement && item.Expediteur === userDepartement
            )
          : []
      );
    } else {
      getProducts();
    }
  };

  const deleteProduct = async (id) => {
    try {
      let result = await fetch(`http://localhost:5000/product/${id}`, {
        method: "DELETE",
      });
      if (result.ok) {
        getProducts();
      } else {
        console.error("Failed to delete product.");
      }
    } catch (error) {
      console.error("An error occurred while deleting the product:", error);
    }
  };

  const viewPdf = async (productId, filename = "") => {
    try {
      const response = await fetch(
        `http://localhost:5000/products/${productId}/pdf`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/pdf",
          },
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.statusText}`);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || `document_${productId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error fetching PDF:", error);
    }
  };

  const handleAffect = async (departement) => {
    setLoadingAffect(true);
    try {
      const response = await fetch(`http://localhost:5000/transfer/${affectProductId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ departement }),
      });
      if (response.ok) {
        alert("Produit affecté avec succès !");
        setShowAffectModal(false);
        setAffectProductId(null);
        getProducts();
      } else {
        alert("Erreur lors du transfert du produit");
      }
    } catch (error) {
      console.error("Erreur lors de l'affectation :", error);
    } finally {
      setLoadingAffect(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/Form1", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white/90 shadow-lg flex flex-col items-center md:items-start p-4 gap-0 md:gap-8 md:rounded-r-3xl z-10">
        {/* Logos */}
         <div className="flex flex-col items-center gap-2 p-4 md:p-8 ">
                <img src={logos} alt="logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
                <img src={logo2} alt="logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
              </div>
        
        {/* Liens de navigation */}
        <nav className="flex flex-col gap-2 w-auto md:w-full mt-4 md:mt-8 items-center md:items-start">
          <a
            href="/"
            className={`block font-bold text-base text-center mb-2 uppercase px-4 py-3 rounded-full transition-all duration-300 shadow-sm
              ${["/Table2", "/"].includes(location.pathname)
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : "text-blue-700 hover:bg-blue-50 hover:scale-105"}
            `}
          >
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faUser} className="text-blue-400" />
              {userDepartement}
            </span>
          </a>
          <Link
            to={"/Boite"}
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Boite"
                ? "bg-gradient-to-r from-blue-100 to-blue-200 text-blue-500 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faInbox} className="text-blue-400" />
                  BOITE DE RECEPTION
            </span>
                </Link>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col p-4 md:p-8">
        {/* Header & actions */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                  <input
            className="w-full md:w-72 px-4 py-2 rounded-lg border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 text-gray-700 bg-white/80 placeholder:text-gray-400 shadow"
                    id="search"
                    name="search"
                    type="search"
                    placeholder="Rechercher"
                    onChange={searchHandle}
                  />
          <div className="flex gap-2 md:gap-4">
            <Link to="/Boite" className="relative">
              <button className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all relative">
                    <FontAwesomeIcon icon={faBell} />
                {notifCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-2 py-0.5">
                    {notifCount}
                      </span>
                    )}
                  </button>
            </Link>
                  <Link to={"/Ajout1"}>
              <button className="p-2 rounded-full bg-green-500 hover:bg-green-600 text-white shadow transition-all">
                      <FontAwesomeIcon icon={faAdd} />
                    </button>
                  </Link>
            <button
              className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow hover:from-blue-500 hover:to-blue-800 transition-all"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
                </div>
              </div>
        {/* Table responsive */}
        <div className="overflow-x-auto bg-white/80 rounded-2xl shadow-lg">
          <table className="min-w-full text-sm md:text-base">
                  <thead>
              <tr className="bg-blue-100 text-blue-700">
                <th className="p-3 text-center">Référence</th>
                <th className="p-3 text-center">Objet</th>
                <th className="p-3 text-center">Contenu</th>
                <th className="p-3 text-center">Date de réception</th>
                <th className="p-3 text-center">Date d'ajout</th>
                <th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
              {products.length > 0 ? (
                products.map((item) => (
                  <tr key={item._id} className="border-b hover:bg-blue-50 transition-all">
                    <td className="p-3 text-center">{item.reference}</td>
                    <td className="p-3 text-center">{item.objet}</td>
                    <td className="p-3 text-center">
                      {item.fichier && (item.fichier.originalname || item.fichier.filename) ? (
                        <span>
                          {item.fichier.originalname
                            ? item.fichier.originalname
                            : item.fichier.filename.split('-').slice(1).join('-')}
                        </span>
                      ) : (
                        <span className="text-gray-400">Non disponible</span>
                            )}
                          </td>
                    <td className="p-3 text-center">{item.dateDeReception}</td>
                    <td className="p-3 text-center">{item.dateDajout}</td>
                    <td className="p-3 text-center flex gap-2 items-center justify-center">
                      {/* Bouton Télécharger */}
                      {item.fichier && item.fichier.filename && (
                        <button
                          className="p-2 rounded-full bg-blue-500 text-white shadow hover:bg-blue-700 transition-all"
                          title="Télécharger"
                          onClick={() => viewPdf(item._id, item.fichier.originalname || item.fichier.filename)}
                        >
                          <FontAwesomeIcon icon={faDownload} />
                        </button>
                      )}
                      {/* Bouton Affecter (existant) */}
                      <button
                        className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                        onClick={() => {
                          setAffectProductId(item._id);
                          setShowAffectModal(true);
                        }}
                        title="Affecter"
                      >
                        <FontAwesomeIcon icon={faAdd} />
                      </button>
                              <button
                        className="p-2 rounded-full bg-red-100 hover:bg-red-300 text-red-700 shadow"
                        title="Supprimer"
                        onClick={() => deleteProduct(item._id)}
                      >
                        <FontAwesomeIcon icon={faTrashAlt} />
                      </button>
                      <Link to={`/Edite1/${item._id}`} title="Modifier">
                        <button className="p-2 rounded-full bg-yellow-200 hover:bg-yellow-300 text-yellow-700 shadow">
                          <FontAwesomeIcon icon={faEdit} />
                              </button>
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                  <td colSpan="7" className="text-center py-8 text-gray-400">Aucun produit trouvé</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
      </main>
      {/* Modal d'affectation */}
      <Affecter
        open={showAffectModal}
        onClose={() => { setShowAffectModal(false); setAffectProductId(null); }}
        onAffect={handleAffect}
        departements={DEPARTEMENTS}
        loading={loadingAffect}
      />
    </div>
  );
};

export default Table2;

