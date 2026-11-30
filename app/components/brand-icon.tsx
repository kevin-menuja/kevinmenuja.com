import {iconSizes,type IconSize} from "./ui-icon";
import type {BrandName} from "./brand-names";

/** A cacheable local sprite preserves original Simple Icons paths and avoids duplicating them in HTML and JS. */
export function BrandIcon({icon,size="md",className}:{icon:BrandName;size?:IconSize;className?:string}){
 return <svg className={["ui-icon","brand-icon",className].filter(Boolean).join(" ")} width={iconSizes[size]} height={iconSizes[size]} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><use href={"/icons/brands.svg#"+icon}/></svg>;
}
