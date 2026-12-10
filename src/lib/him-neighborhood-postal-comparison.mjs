/** Compare recorded postal associations, not municipal boundaries or coverage. */
export function compareNeighborhoodPostalScope(scope,parent){
 if(scope?.family!=='neighborhood'||parent?.family!=='city'||scope.state!==parent.state||scope.parent!==parent.path)return null;
 const area=new Set(scope.zips),city=new Set(parent.zips);
 const shared=[...area].filter(z=>city.has(z)).length;
 if(!shared)return null;
 const additionalCity=city.size-shared,additionalArea=area.size-shared;
 return {areaCount:area.size,cityCount:city.size,shared,additionalCity,additionalArea,identical:additionalCity===0&&additionalArea===0};
}
