import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { abbreviateDepartement } from "./departements";
import {
  faPlus,
  faDownload,
  faTrash,
  faUser,
  faInbox,
  faHistory,
  faSignOutAlt
} from "@fortawesome/free-solid-svg-icons";

function Boite() {
  const [products, setProducts] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const [showConfirm, setShowConfirm] = useState(null); // id du courrier à ajouter
  const [addingId, setAddingId] = useState(null); // loading state

  useEffect(() => {
    const markAndFetch = async () => {
      await markAsRead();
      await getProducts();
    };
    markAndFetch();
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
    window.location.href = "/Form1";
    return null;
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
      const result = await fetch(`http://localhost:5000/inbox?departement=${encodeURIComponent(userDepartement)}`);
      const data = await result.json();
      // Tri défensif côté client si le serveur ne renvoyait pas déjà trié
      data.sort((a, b) => {
        const drA = a.dateDeReception ? new Date(a.dateDeReception) : null;
        const drB = b.dateDeReception ? new Date(b.dateDeReception) : null;
        if (drA && drB && drB - drA !== 0) return drB - drA;
        const daA = a.dateDajout ? new Date(a.dateDajout) : null;
        const daB = b.dateDajout ? new Date(b.dateDajout) : null;
        if (daA && daB && daB - daA !== 0) return daB - daA;
        return (a._id < b._id) ? 1 : -1;
      });
      setProducts(data);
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
      // Au lieu de supprimer, on marque comme traité pour conserver l'historique "reçu" + "interne"
      let result = await fetch(`http://localhost:5000/product/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isHandled: true })
      });
      if (result.ok) {
        getProducts();
      } else {
        alert("Erreur lors du traitement du courrier.");
      }
    } catch (error) {
      alert("Erreur lors du traitement du courrier.");
    }
  };

  // Fonction de recherche
  const searchHandle = async (event) => {
    let key = event.target.value;
    if (key) {
      try {
        const result = await fetch(`http://localhost:5000/inbox?departement=${encodeURIComponent(userDepartement)}&search=${encodeURIComponent(key)}`);
        const data = await result.json();
        
        // Tri robuste: dateDeReception desc, puis dateDajout desc, puis _id desc
        data.sort((a, b) => {
          const dateA = a.dateDeReception ? new Date(a.dateDeReception) : null;
          const dateB = b.dateDeReception ? new Date(b.dateDeReception) : null;
          if (dateA && dateB && dateB - dateA !== 0) return dateB - dateA;
          const addA = a.dateDajout ? new Date(a.dateDajout) : null;
          const addB = b.dateDajout ? new Date(b.dateDajout) : null;
          if (addA && addB && addB - addA !== 0) return addB - addA;
          return (a._id < b._id) ? 1 : -1;
        });
        
        setProducts(data);
      } catch (error) {
        console.error("Erreur lors de la recherche:", error);
      }
    } else {
      getProducts();
    }
  };

  
  const handleAddToTable2 = async (item) => {
    setAddingId(item._id);
    try {
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const payload = {
        reference: item.reference,
        objet: item.objet,
        dateDeReception: item.dateDeReception, 
        dateDajout: dateStr, 
        fichier: item.fichier,
        ExpedDest: userDepartement,
        Expediteur: userDepartement, 
      };
      console.log('Payload envoyé à /clone-product:', payload);
      const response = await fetch("http://localhost:5000/clone-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      setShowConfirm(null);
      setAddingId(null);
      if (response.ok) {
        alert("Succès: " + (data.message || "Courrier ajouté dans Table2 !"));
        await deleteProduct(item._id);
        navigate("/Table2");
        window.location.reload();
      } else {
        alert("Erreur: " + (data.message || JSON.stringify(data)));
      }
    } catch (e) {
      setAddingId(null);
      alert("Erreur JS: " + e.message);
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
        <div className="flex flex-col items-center gap-2 pt-0 pb-4 md:pt-0 md:pb-8">
          <img src={logos} alt="Logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
          <img src={logo2} alt="Logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
        </div>
        {/* Liens de navigation */}
        <nav className="flex flex-col gap-2 w-auto md:w-full mt-4 md:mt-8 items-center md:items-start">
          <a
            href="/Table2"
            className={`block font-bold text-base text-center mb-2 uppercase px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              ${["/Table2", "/"].includes(location.pathname)
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : "text-blue-700 hover:bg-blue-50 hover:scale-105"}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faUser} className="text-blue-400" />
              {abbreviateDepartement(userDepartement)}
            </span>
          </a>
          <Link
            to="/Boite"
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Boite"
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faInbox} className="text-blue-400" />
              BOITE DE RECEPTION
            </span>
          </Link>
          <Link
            to="/Historique"
            className={`block font-bold text-base text-center px-4 py-2 rounded-full transition-all duration-300 shadow-sm w-full md:w-52
              text-blue-700 hover:bg-blue-50 hover:scale-105
              ${location.pathname === "/Historique"
                ? "bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105"
                : ""}
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faHistory} className="text-blue-400" />
              HISTORIQUE
            </span>
          </Link>
        </nav>
        <div className="flex-1" />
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
            placeholder="Rechercher par référence, objet, nom, département, date..."
            onChange={searchHandle}
          />
          <div className="flex gap-2 md:gap-4">
            <button
              className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600 text-white font-semibold shadow hover:from-blue-500 hover:to-blue-800 transition-all"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
          </div>
        </div>
        <div className="overflow-x-auto rounded-2xl shadow-lg bg-white/80">
          <table className="min-w-full table-fixed divide-y divide-blue-200">
            <thead className="bg-blue-100 text-blue-700">
              <tr>
                <th className="p-3 text-center uppercase tracking-wider">Référence</th>
                <th className="p-3 text-center uppercase tracking-wider">Objet</th>
                <th className="p-3 text-center uppercase tracking-wider">Contenu</th>
                <th className="p-3 text-center uppercase tracking-wider">Département expéditeur</th>
                <th className="p-3 text-center uppercase tracking-wider">Annotation</th>
                <th className="p-3 text-center uppercase tracking-wider">Date de réception</th>
                <th className="p-3 text-center uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-blue-100">
              {products.length > 0 ? (
                products.map((item) => (
                  <tr key={item._id} className={`transition-all ${item.isNew ? "bg-blue-400 border-l-8 border-orange-500 font-bold text-white" : "hover:bg-blue-50"}`}>
                    <td className="p-3 text-center align-middle font-medium">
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
                        <a
                          href={`http://localhost:5000/files/${encodeURIComponent(item.fichier.filename)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 underline hover:text-blue-700"
                        >
                          {item.fichier.originalname
                            ? item.fichier.originalname
                            : item.fichier.filename.split('-').slice(1).join('-')}
                        </a>
                      ) : (
                        <span className="text-gray-400">Non disponible</span>
                      )}
                    </td>
                    <td className="p-3 text-center align-middle">{item.Expediteur || <span className='italic text-gray-400'>Inconnu</span>}</td>
                    <td className="p-3 text-center align-middle">{item.annotation || <span className='italic text-gray-400'>-</span>}</td>
                    <td className="p-3 text-center align-middle">{item.dateDeReception}</td>
                    <td className="p-3 text-center align-middle">
                      <div className="flex flex-row gap-2 justify-center items-center">
                        {item.fichier && item.fichier.filename && (
                          <>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <button
                                className="p-2 rounded-full bg-green-100 hover:bg-green-200 text-green-700 shadow transition-all"
                                title="Ajouter"
                                onClick={() => setShowConfirm(item._id)}
                              >
                                <FontAwesomeIcon icon={faPlus} />
                              </button>
                              {showConfirm === item._id && (
                                <div
                                  className="absolute z-50 bg-white/90 border border-blue-200 rounded-xl shadow-lg p-2 flex flex-col items-center gap-2 transition-all duration-300 hover:shadow-blue-200 min-w-[140px] max-w-[180px]"
                                  style={{ right: '2.5rem', top: '50%', transform: 'translateY(-50%)' }}
                                >
                                  <div className="font-bold text-blue-700 text-sm text-center mb-1">Voulez-vous ajouter ?</div>
                                  <div className="flex gap-2 w-full justify-center">
                                    <button
                                      className="flex-1 px-3 py-1 rounded-full bg-gradient-to-r from-green-400 to-green-600 text-white font-bold shadow hover:from-green-500 hover:to-green-800 transition-all duration-200 text-xs"
                                      disabled={addingId === item._id}
                                      onClick={() => handleAddToTable2(item)}
                                    >
                                      OUI
                                    </button>
                                    <button
                                      className="flex-1 px-3 py-1 rounded-full bg-gray-200 text-gray-700 font-bold shadow hover:bg-gray-400 transition-all duration-200 text-xs"
                                      onClick={() => setShowConfirm(null)}
                                    >
                                      NON
                                    </button>
                                  </div>
                                  <div className="w-0 h-0 border-t-6 border-b-6 border-l-8 border-t-transparent border-b-transparent border-l-blue-200 absolute right-[-8px] top-1/2 transform -translate-y-1/2"></div>
                                </div>
                              )}
                            </div>
                          </>
                        )}
                          <button
                            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                            title="Télécharger"
                            onClick={() => viewPdf(item._id, item.fichier?.filename)}
                          >
                            <FontAwesomeIcon icon={faDownload} />
                        </button>
                        <button
                          className="p-2 rounded-full bg-red-100 hover:bg-red-300 text-red-700 shadow"
                          title="Supprimer"
                          onClick={() => deleteProduct(item._id)}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="p-4 text-center text-blue-400 font-semibold text-lg">Aucun courrier trouvé</td>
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
