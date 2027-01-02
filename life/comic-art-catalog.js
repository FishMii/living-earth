/* Living Earth Comic Art Catalog V2.0.
   Keys: stable event titles and choice labels from EVENTS.
   Each entry references the actual room and shared character identity renderer.
   Main and result stages are reusable static SVG compositions, not motion timelines.
   Add new event art here without changing event logic. */
window.LEComicArtCatalog=Object.freeze({
 'A warm voice':Object.freeze({id:'warm-voice',artVersion:'2.0',sceneRef:'current-room',characterRefs:'present-event-participants',main:{motif:'song',expression:'neutral'},results:{
  'Listen quietly':{motif:'quiet',expression:'smile'},'Babble back':{motif:'answer',expression:'happy'}
 }}),
 'A loud noise':Object.freeze({id:'loud-noise',sceneRef:'current-room',characterRefs:'present-event-participants',main:{motif:'',expression:'surprised'},results:{
  'Cry':{motif:'',expression:'smile'},'Stare':{motif:'',expression:'thinking'}
 }})
});
