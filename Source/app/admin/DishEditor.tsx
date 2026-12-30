'use client';
import {useState,useRef,type FormEvent} from 'react';
import {ImagePlus,Trash2,ChevronDown} from 'lucide-react';
import {type Dish,groups} from '../../lib/seed';
import {Dialog} from '../Elements';
import {HoldButton} from '../Micro';

async function upload(source:File){
 if(source.size>24*1024*1024)throw new Error('Choose an image smaller than 24 MB.');
 const bitmap=await createImageBitmap(source);
 const factor=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');
 canvas.width=Math.max(1,Math.floor(bitmap.width*factor));
 canvas.height=Math.max(1,Math.floor(bitmap.height*factor));
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Photo processing is unavailable.');
 ctx.fillStyle='#fbf6ea';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
 const blob=await new Promise<Blob|null>(done=>canvas.toBlob(done,'image/jpeg',.84));
 if(!blob)throw new Error('Choose another photo.');
 const res=await fetch('/api/photos',{method:'POST',headers:{'x-menu-action':'owner-edit','Content-Type':'image/jpeg'},body:blob});
 const result=await res.json() as {photo?:string;message?:string};
 if(!res.ok||!result.photo)throw new Error(result.message||'Photo upload failed.');
 return result.photo;
}
export default function DishEditor({item,existing,save,close,remove}:{
 item:Dish;existing:boolean;save:(dish:Dish)=>void;close:()=>void;remove:()=>void;
}){
 const [draft,setDraft]=useState(item);
 const [price,setPrice]=useState(item.price?String(item.price):'');
 const [error,setError]=useState('');
 const [confirm,setConfirm]=useState(false);
 const [busy,setBusy]=useState(false);
 const [file,setFile]=useState<File|null>(null);
 const [image,setImage]=useState(item.photo);
 const readerRef=useRef<FileReader|null>(null);
 async function commit(e:FormEvent){
  e.preventDefault();
  if(busy)return;
  if(!draft.name.trim()){setError('Enter a dish name.');return;}
  setBusy(true);setError('');
  try{
   const photo=file?await upload(file):draft.photo;
   save({...draft,name:draft.name.trim(),description:draft.description.trim(),photo,price:Number(price)});
  }catch(err){setError(err instanceof Error?err.message:'Could not save the dish.');setBusy(false);}
 }
 function choose(file:File|null){
  if(file&&(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>24*1024*1024)){
   setError('Choose a JPEG, PNG or WebP file up to 24 MB.');return;
  }
  readerRef.current?.abort();setError('');setFile(file);
  if(!file){setImage('');setDraft({...draft,photo:''});return;}
  const reader=new FileReader();readerRef.current=reader;reader.onload=()=>setImage(String(reader.result));reader.readAsDataURL(file);
 }
 return <Dialog label={existing?'Edit dish':'Add dish'} close={()=>{if(!busy)close();}}>
  <div className="panel owner-edit"><div className="eyeline">Menu editor</div>
  {confirm?<div className="confirm">
   <h2>Remove dish?</h2><p>“{item.name}” will leave the menu when you publish your changes.</p>
   <HoldButton className="btn red wide" onConfirm={remove}>Hold to remove dish</HoldButton>
   <button className="inline" onClick={()=>setConfirm(false)}>Keep dish</button>
  </div>:<>
   <h2>{existing?'Edit dish':'Add dish'}</h2>
   <form className="form" onSubmit={commit}>
    <label>Dish name<input required value={draft.name} maxLength={64} placeholder="e.g. Miso aubergine" onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
    <div className="two">
     <label>Category<span className="select"><select value={draft.group} onChange={e=>setDraft({...draft,group:e.target.value})}>
      {groups.map(g=><option key={g.name}>{g.name}</option>)}
     </select><ChevronDown/></span></label>
     <label>Price (₹)<input type="number" min="1" max="99999" step="1" required inputMode="numeric" placeholder="0" value={price} onChange={e=>setPrice(e.target.value)}/></label>
    </div>
    <label>Description<textarea rows={2} maxLength={190} value={draft.description} placeholder="Ingredients and preparation" onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
    <div className="photo-field">
     {image&&<img src={image} alt="Dish preview"/>}
     <label className="file-button drop-zone"
       onDragOver={e=>{e.preventDefault();e.currentTarget.classList.add('dragging');}}
       onDragLeave={e=>e.currentTarget.classList.remove('dragging')}
       onDrop={e=>{e.preventDefault();e.currentTarget.classList.remove('dragging');
        const f=e.dataTransfer.files?.[0];if(f)choose(f);}}><ImagePlus size={19}/>{image?'Change photo':'Add photo'}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{if(e.target.files?.[0])choose(e.target.files[0]);e.target.value='';}}/>
     </label>
     {image&&<button type="button" className="icon" aria-label="Remove photo" onClick={()=>choose(null)}><Trash2/></button>}
    </div>
    <label>Availability<span className="select"><select value={draft.status} onChange={e=>setDraft({...draft,status:e.target.value as Dish['status']})}>
     <option value="available">Available</option><option value="sold">Sold out</option><option value="hidden">Hidden from guests</option>
    </select><ChevronDown/></span></label>
    <label className="check"><input type="checkbox" checked={draft.veg} onChange={e=>setDraft({...draft,veg:e.target.checked})}/>Vegetarian</label>
    <label className="check"><input type="checkbox" checked={draft.featured} onChange={e=>setDraft({...draft,featured:e.target.checked})}/>Include in Today’s picks</label>
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="btn red wide" type="submit" disabled={busy}>{busy?'Saving…':existing?'Save changes':'Add to draft'}</button>
    <p className="fine">Publish the draft to update the guest menu.</p>
    {existing&&<button type="button" className="danger" disabled={busy} onClick={()=>setConfirm(true)}>Remove dish</button>}
   </form>
  </>}
  </div>
 </Dialog>;
}
