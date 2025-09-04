
import ReactDOM  from "react-dom/client"
import App from './App.jsx';
import "./../node_modules/bootstrap/dist/css/bootstrap.min.css";
import logo from './images/logo.JPG';


// Set document title
document.title = 'CourrierPro';

// Replace favicon with project logo
const ensureFavicon = (href) => {
	let link = document.querySelector("link[rel='icon']");
	if (!link) {
		link = document.createElement('link');
		link.setAttribute('rel', 'icon');
		document.head.appendChild(link);
	}
	link.setAttribute('href', href);
};

ensureFavicon(logo);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(

	<App />
);