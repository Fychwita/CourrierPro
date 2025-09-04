import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHistory,
  faDownload,
  faTrashAlt,
  faEye,
  faSignOutAlt,
  faUser,
  faInbox,
  faTable,
  faPlus,
  faEdit,
  faSignOutAlt as faLogout,
  faBell,
  faAdd,
  faShareSquare
} from "@fortawesome/free-solid-svg-icons";
import logos from "../images/logo1.png";
import logo2 from "../images/logo2.png";
import { abbreviateDepartement } from "./departements";

const Historique = () => {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false); // Initialiser à false
  const [notifCount, setNotifCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem("user"));
  const userDepartement = user?.fonction;

  useEffect(() => {
    if (!user || !userDepartement) {
      navigate("/Form1");
      return;
    }
    
    // Charger les données immédiatement
    getProducts();
    fetchNotifCount();
  }, []); // Dépendances vides pour ne charger qu'une seule fois

  const fetchNotifCount = async () => {
    try {
      console.log('Récupération du compteur de notifications...');
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // Timeout de 5 secondes
      
      const response = await fetch(`http://localhost:5000/notifications?departement=${encodeURIComponent(userDepartement)}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      const data = await response.json();
      setNotifCount(data.count || 0);
      console.log('Compteur de notifications récupéré:', data.count || 0);
    } catch (error) {
      console.error("Erreur lors de la récupération des notifications:", error);
      setNotifCount(0);
    }
  };

  const getProducts = async () => {
    try {
      console.log('Début du chargement de l\'historique pour:', userDepartement);
      setLoading(true);
      
      // Récupérer tous les documents liés au département (reçus et envoyés)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // Timeout de 10 secondes
      
      const result = await fetch(`http://localhost:5000/historique?departement=${encodeURIComponent(userDepartement)}`, {
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Réponse du serveur reçue');
      
      if (!result.ok) {
        console.error('Erreur HTTP:', result.status, result.statusText);
        setLoading(false);
        return;
      }
      
      const data = await result.json();
      console.log('Données reçues:', data.length, 'documents');
      
      // Trier par date de réception décroissante, puis par _id décroissant
      data.sort((a, b) => {
        if (a.dateDeReception && b.dateDeReception) {
          const dateA = new Date(a.dateDeReception);
          const dateB = new Date(b.dateDeReception);
          if (dateB - dateA !== 0) return dateB - dateA;
          return b._id.localeCompare(a._id);
        }
        return b._id.localeCompare(a._id);
      });
      
      setProducts(data);
      console.log('Historique chargé avec succès');
    } catch (error) {
      console.error("Erreur lors de la récupération des données:", error);
      if (error.name === 'AbortError') {
        console.log('Requête annulée par timeout');
      }
    } finally {
      setLoading(false);
      console.log('Chargement terminé');
    }
  };

  const searchHandle = async (event) => {
    let key = event.target.value;
    if (key) {
      try {
        const result = await fetch(`http://localhost:5000/historique?departement=${encodeURIComponent(userDepartement)}&search=${encodeURIComponent(key)}`);
        const data = await result.json();
        
        // Trier par date de réception décroissante, puis par _id décroissant
        data.sort((a, b) => {
          if (a.dateDeReception && b.dateDeReception) {
            const dateA = new Date(a.dateDeReception);
            const dateB = new Date(b.dateDeReception);
            if (dateB - dateA !== 0) return dateB - dateA;
            return b._id.localeCompare(a._id);
          }
          return b._id.localeCompare(a._id);
        });
        
        setProducts(data);
      } catch (error) {
        console.error("Erreur lors de la recherche:", error);
      }
    } else {
      getProducts();
    }
  };

  const hideHistoriqueEntry = async (idWithSuffix) => {
    try {
      const realId = (idWithSuffix || "").toString().split('_')[0];
      if (!window.confirm("Masquer cette entrée d'historique pour votre département ? Le document original restera accessible ailleurs.")) return;
      const result = await fetch(`http://localhost:5000/historique/hide/${realId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ departement: userDepartement })
      });
      if (result.ok) {
        getProducts();
      } else {
        console.error('Masquage échoué:', result.status, result.statusText);
      }
    } catch (error) {
      console.error('Erreur lors du masquage:', error);
    }
  };

  const downloadFile = async (item) => {
    try {
      if (!item?.fichier?.filename) return;
      const response = await fetch(`http://localhost:5000/files/${encodeURIComponent(item.fichier.filename)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.fichier.originalname || item.fichier.filename.split('-').slice(1).join('-') || 'document';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Téléchargement impossible:', e);
      // Fallback: ouvrir dans un nouvel onglet
      window.open(`http://localhost:5000/files/${encodeURIComponent(item?.fichier?.filename)}`, '_blank');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/Form1");
  };

  const getTypeDocument = (item) => {
    // Utiliser le nouveau champ actionType si disponible
    if (item.actionType) {
      switch (item.actionType) {
        case 'interne':
          return "Interne";
        case 'envoye':
          return "Envoyé";
        case 'recu':
          return "Reçu";
        default:
          return "Autre";
      }
    }
    
    // Logique de fallback pour l'ancien système
    if (item.Expediteur === userDepartement && item.ExpedDest !== userDepartement) {
      return "Envoyé";
    } else if (item.Expediteur !== userDepartement && item.ExpedDest === userDepartement) {
      return "Reçu";
    } else if (item.Expediteur === userDepartement && item.ExpedDest === userDepartement) {
      return "Interne";
    }
    return "Autre";
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "Envoyé":
        return "bg-green-100 text-green-800 border-green-200";
      case "Reçu":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Interne":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-blue-600">Chargement de l'historique...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white/90 shadow-lg flex flex-col items-center md:items-start p-4 gap-0 md:gap-8 md:rounded-r-3xl z-10">
        {/* Logos alignés verticalement au niveau de la barre de recherche */}
        <div className="flex flex-col items-center gap-2 pt-0 pb4 md:pt-0 md:pb-8">
          <img src={logos} alt="logo1" className="w-16 h-16 md:w-20 md:h-20 object-contain" />
          <img src={logo2} alt="logo2" className="w-12 h-12 md:w-12 md:h-12 object-contain" />
        </div>
        {/* Liens de navigation style Boite */}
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
              bg-gradient-to-r from-blue-200 to-blue-400 text-blue-900 shadow-lg border-l-4 border-blue-500 scale-105
            `}
          >
            <span className="inline-flex items-center gap-2 justify-center w-full">
              <FontAwesomeIcon icon={faHistory} className="text-blue-400" />
              HISTORIQUE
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
            placeholder="Rechercher par référence, objet, nom, département, date..."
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
              <button className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all">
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
            <thead className="bg-blue-100 text-blue-700">
              <tr>
                <th className="p-3 text-center uppercase tracking-wider">Type</th>
                <th className="p-3 text-center uppercase tracking-wider">Référence</th>
                <th className="p-3 text-center uppercase tracking-wider">Objet</th>
                <th className="p-3 text-center uppercase tracking-wider">Contenu</th>
                <th className="p-3 text-center uppercase tracking-wider">Département</th>
                <th className="p-3 text-center uppercase tracking-wider">Date d'arrivée</th>
                <th className="p-3 text-center uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((item) => {
                  const type = getTypeDocument(item);
                  const typeColor = getTypeColor(type);
                  return (
                    <tr key={item._id} className="border-b hover:bg-blue-50 transition-all">
                      <td className="p-3 text-center align-middle">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${typeColor}`}>
                          {type}
                        </span>
                      </td>
                      <td className="p-3 text-center align-middle font-medium text-gray-900">
                        {item.reference}
                      </td>
                      <td className="p-3 text-center align-middle text-gray-700">
                        {item.objet}
                      </td>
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
                      <td className="p-3 text-center align-middle">
                        {type === "Envoyé" ? item.ExpedDest : item.Expediteur}
                        {item.actionDescription && (
                          <div className="text-xs text-gray-500 mt-1">
                            {item.actionDescription}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-center align-middle text-gray-600">
                        {item.actionDate || item.dateDeReception}
                      </td>
                      <td className="p-3 text-center flex gap-2 items-center justify-center">
                        {/* Bouton Télécharger */}
                        {item.fichier && item.fichier.filename && (
                          <button
                            className="p-2 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-700 shadow transition-all"
                            title="Télécharger"
                            onClick={() => downloadFile(item)}
                          >
                            <FontAwesomeIcon icon={faDownload} />
                          </button>
                        )}
                        {/* Bouton Supprimer */}
                        <button
                          className="p-2 rounded-full bg-red-100 hover:bg-red-300 text-red-700 shadow"
                          title="Masquer cette entrée dans l'historique"
                          onClick={() => hideHistoriqueEntry(item._id)}
                        >
                          <FontAwesomeIcon icon={faTrashAlt} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-12">
                    <FontAwesomeIcon icon={faHistory} className="text-gray-400 text-4xl mb-4" />
                    <p className="text-gray-500 text-lg">Aucun document dans l'historique</p>
                    <p className="text-gray-400 text-sm mt-2">L'historique affiche tous les documents reçus et envoyés par votre département</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

export default Historique; 