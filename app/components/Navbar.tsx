import {Link} from "react-router";

const Navbar = () => {
    return (
        <nav className="navbar">
            <Link to="/">
                <p className="text-2xl font-bold text-gradient hover:scale-105 transition-transform duration-300">RESUMIND</p>
            </Link>
            <Link to="/upload" className="primary-button !w-fit text-sm">
                Upload Resume
            </Link>
        </nav>
    )
}
export default Navbar
