import { Guidelines, Shop } from "./home/Overview.jsx";
import Needs from "./home/Needs.jsx";
import GetInvolved from "./home/GetInvolved.jsx";
import DriveBys from "./home/DriveBys.jsx";
import Thanks from "./home/Thanks.jsx";
import ToTop from "../components/ToTop.jsx";

// One page each. The sections themselves live in ./home/.
export const GetInvolvedPage = () => (<><Needs /><GetInvolved /><ToTop /></>);
export const ShoppingPage = () => (<><Guidelines /><Shop /><ToTop /></>);
export const CrewPage = () => <Thanks />;
export const NeedHelpPage = () => <DriveBys />;
