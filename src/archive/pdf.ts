import pdfMake from 'pdfmake/build/pdfmake'
import fonts from 'pdfmake/build/vfs_fonts'
import {download,report,type Session} from './session'

export function exportPdf(session:Session){
 const s=report(session)
 const fields=[['Prima',s.before],['Dopo',s.after]] as const
 const title=(text:string)=>({text,bold:true,color:'#006e60',marginTop:14,marginBottom:5})
 const doc=pdfMake.createPdf({
  defaultStyle:{fontSize:10,lineHeight:1.2,color:'#103c40'},
  pageSize:'A4',pageMargins:[40,45,40,52],
  footer:(n,total)=>({text:'APS BIKE4CiTY ETS   /   InControPedale     ·     '+n+' / '+total,alignment:'center',fontSize:9}),
  content:[
   {text:'BIKE4CITY    /    BikeFit',fontSize:20,bold:true},
   {text:'Sessione '+s.reference+'   ·   '+s.date+'   ·   '+s.bicycle,marginTop:8},
   title('Acquisizioni e qualità'),
   ...fields.map(([name,value])=>({text:name+' · '+value.source+' · '+(value.quality||'Qualità non indicata'),marginBottom:5})),
   title('Confronto delle misure'),
   {table:{headerRows:1,widths:['*',65,65,75],body:[
    ['Misura','Prima','Dopo','Differenza'].map(text=>({text,bold:true,fillColor:'#def3ea'})),
    ...s.comparison
   ]},layout:'lightHorizontalLines'},
   {text:'Differenza = dopo − prima. Il trattino indica un dato mancante.',fontSize:9,marginTop:6},
   {text:'Angoli 2D in gradi. Flessione di ginocchio e gomito = 180° − angolo interno. Busto riferito all’orizzontale. Confronta solo riprese dello stesso lato e della stessa fase di pedalata.',fontSize:9,marginTop:5},
   title('Modifiche effettuate'),s.changes||'Non indicate',
   title('Osservazioni'),s.notes||'Non indicate',
   {text:s.notice,marginTop:20,fontSize:9}
  ]
 },undefined,undefined,fonts)
 doc.getBlob(blob=>download(blob,'bikefit-'+s.date+'.pdf'))
}
