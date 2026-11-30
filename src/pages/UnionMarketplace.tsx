import { Link } from 'react-router-dom';
import { ArrowUpRight, Truck, Caravan, CookingPot } from 'lucide-react';
import { Button } from '@/components/ui/button';
export function UnionMarketplace(){
  return <section className="ou-library ou-marketplace"><header><div><p className="ou-kicker">The marketplace</p><h2>Your next setup.</h2></div><Button asChild variant="ghost"><Link to="/search?mode=sale">All listings <ArrowUpRight/></Link></Button></header><p>Explore trucks, trailers and equipment from Vendibook sellers.</p><div className="ou-market-options">{[{category:'food_truck',label:'Food trucks',icon:Truck},{category:'food_trailer',label:'Food trailers',icon:Caravan},{category:'food_cart',label:'Carts & equipment',icon:CookingPot}].map(({category,label,icon:Icon})=><Button asChild variant="ghost" className="ou-market-link" key={category}><Link to={'/search?mode=sale&category='+category}><Icon/><span>{label}</span><ArrowUpRight/></Link></Button>)}</div><Link className="ou-text-link" to="/buy-on-vendibook">How buying works <ArrowUpRight size={16}/></Link></section>;
}
