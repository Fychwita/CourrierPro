import React, { useEffect, useState } from "react";
import { Link, useNavigate, Navigate, useLocation } from "react-router-dom";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faTrashAlt, faUser, faInbox } from "@fortawesome/free-solid-svg-icons";

function Boite() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();

  let user = null;
  let userDepartement = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
    userDepartement = user && user.fonction ? user.fonction : null;
  } catch (e) {
    userDepartement = null;
  }

  useEffect(() => {
    const markAndFetch = async () => {
      await markAsRead();
      await getProducts();
    };
    markAndFetch();
  }, []);

  if (!userDepartement) {
    return <Navigate to="/Form1" replace />;
  }

  const markAsRead = async () => {
    try {
      await fetch(`http://localhost:5000/notifications/mark-read?departement=${encodeURIComponent(userDepartement)}`, { method: 'PUT' });
    } catch (error) {
      // Silencieux
    }
  };

  const getProducts = async () => {
    try {
      const result = await fetch(`http://localhost:5000/products?departement=${encodeURIComponent(userDepartement)}`);
      const data = await result.json();
      // Filtrer pour n'afficher que les courriers affectés à ce département par un autre service
      setProducts(data.filter(item => item.ExpedDest === userDepartement && item.Expediteur && item.Expediteur !== userDepartement));
    } catch (error) {
      console.error("Erreur lors de la récupération des produits :", error);
    }
  };

  // Fonction pour télécharger le PDF avec le nom d'origine
  const viewPdf = async (id, filename = "") => {
    try {
      const response = await fetch(`http://localhost:5000/products/${id}/pdf`);
      if (!response.ok) throw new Error("Erreur lors du téléchargement du PDF");
      const blob = await response.blob();
      // Récupère le nom du fichier si possible
      const downloadFilename = filename || `document_${id}.pdf`;
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = downloadFilename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Impossible de télécharger le PDF");
      console.error(error);
    }
  };

  // Fonction pour afficher le fichier dans un nouvel onglet (PDF natif, DOC/DOCX via Google Docs Viewer)
  const showFile = (id, filename, contentType) => {
    const url = `http://localhost:5000/products/${id}/pdf`;
    if (contentType === "application/pdf") {
      window.open(url, "_blank");
    } else {
      // Google Docs Viewer pour DOC/DOCX
      window.open(`https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`, "_blank");
    }
  };

  // Fonction pour supprimer un courrier
  const deleteProduct = async (id) => {
    try {
      let result = await fetch(`http://localhost:5000/product/${id}`, {
        method: "DELETE",
      });
      if (result.ok) {
        getProducts();
      } else {
        alert("Erreur lors de la suppression du courrier.");
      }
    } catch (error) {
      alert("Erreur lors de la suppression du courrier.");
    }
  };

  // Déconnexion sécurisée
  const handleLogout = () => {
    try {
      localStorage.removeItem("user");
    } catch (e) {
      // localStorage inaccessible, on ignore
    }
    navigate("/Form1", { replace: true });
  };
    window.products = products;
  return ( 
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white/90 shadow-lg flex flex-col items-center md:items-start p-4 gap-0 md:gap-8 md:rounded-r-3xl z-10">
        {/* Logos */}
        <div className="flex flex-row md:flex-col items-center gap-2 md:gap-4 w-auto md:w-full">
          <img src={logos} alt="Logo1" className="w-12 h-12 md:w-16 md:h-16 object-contain" />
          <img src={logo2} alt="Logo2" className="w-12 h-12 md:w-16 md:h-16 object-contain" />
        </div>
        {/* Liens de navigation */}
        <nav className="flex flex-col gap-2 w-auto md:w-full mt-4 md:mt-8 items-center md:items-start">
          <a
            href="/Table2"
            className={`block font-bold text-base text-center mb-2 uppercase px-4 py-2 rounded-full transition-all duration-300 shadow-sm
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
            to="/Boite"
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Boite"
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faInbox} className="text-blue-400" />
              BOITE DE RECEPTION
            </span>
          </Link>
        </nav>
        <div className="flex-1" />
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col p-4 md:p-8">
        <div className="flex flex-row justify-end items-center mb-6">
          <button
            className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow hover:from-blue-500 hover:to-blue-800 transition-all"
            onClick={handleLogout}
          >
            Déconnexion
          </button>
        </div>
        <div className="overflow-x-auto rounded-2xl shadow-lg bg-white/80">
          <table className="min-w-full table-fixed divide-y divide-blue-200">
            <thead className="bg-blue-100 text-blue-700">
              <tr>
                <th className="p-3 text-center uppercase tracking-wider">Référence</th>
                <th className="p-3 text-center uppercase tracking-wider">Objet</th>
                <th className="p-3 text-center uppercase tracking-wider">Contenu</th>
                <th className="p-3 text-center uppercase tracking-wider">Département expéditeur</th>
                <th className="p-3 text-center uppercase tracking-wider">Date de réception</th>
                <th className="p-3 text-center uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-blue-100">
              {products.length > 0 ? (
                products.map((item) => (
                  <tr key={item._id} className={`transition-all ${item.isNew ? "bg-blue-400 border-l-8 border-orange-500 font-bold text-white" : "hover:bg-blue-50"}`}>
                    <td className="p-3 text-center font-medium align-middle flex items-center gap-2">
                      {item.isNew && (
                        <span className="inline-block bg-orange-500 text-white text-xs px-2 py-1 rounded-full mr-2">
                          Nouveau
                        </span>
                      )}
                      {item.reference}
                    </td>
                    <td className="p-3 text-center align-middle">{item.objet}</td>
                    <td className="p-3 text-center align-middle">
                      {item.fichier && (item.fichier.originalname || item.fichier.filename) ? (
                        <span>
                          {item.fichier.originalname
                            ? item.fichier.originalname
                            : item.fichier.filename.split('-').slice(1).join('-')}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Non disponible</span>
                      )}
                    </td>
                    <td className="p-3 text-center align-middle">{item.Expediteur || <span className='italic text-gray-400'>Inconnu</span>}</td>
                    <td className="p-3 text-center align-middle">{item.dateDeReception}</td>
                    <td className="p-3 text-center align-middle">
                      <div className="flex flex-row gap-2 justify-center items-center">
                        {item.fichier && item.fichier.filename && (
                          <button
                            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                            title="Télécharger"
                            onClick={() => viewPdf(item._id, item.fichier?.filename)}
                          >
                            <FontAwesomeIcon icon={faDownload} />
                          </button>
                        )}
                        <button
                          className="px-3 py-1 rounded-full bg-blue-500 text-white font-semibold text-sm shadow hover:bg-green-700 transition-all min-w-[100px]"
                          onClick={() => showFile(item._id, item.fichier?.filename, item.fichier?.contentType)}
                        >
                          Afficher
                        </button>
                        <button
                          className="p-2 rounded-full bg-red-100 hover:bg-red-300 text-red-700 shadow"
                          title="Supprimer"
                          onClick={() => deleteProduct(item._id)}
                        >
                          <FontAwesomeIcon icon={faTrashAlt} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-blue-400 font-semibold text-lg">Aucun courrier trouvé</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default Boite;
