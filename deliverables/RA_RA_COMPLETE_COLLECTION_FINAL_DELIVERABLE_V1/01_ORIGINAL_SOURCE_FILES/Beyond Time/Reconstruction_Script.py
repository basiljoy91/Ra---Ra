from pathlib import Path
import io,re,shutil,base64,zipfile,json,gc
import cv2,numpy as np
from PIL import Image,ImageCms,ImageDraw,ImageFont
import cairosvg
Image.MAX_IMAGE_PIXELS=None
P=Path('/mnt/data');D=P/'RA_RA_Beyond_Time_V6_300PPI'
for d in ('01_Print_PNG','02_Print_TIFF','03_Editable_Master','04_Proofs','05_Original_References'): (D/d).mkdir(parents=True,exist_ok=True)
W,H=5906,7087;dpi=(300,300);icc=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
orig=P/'Back(4).png';fr=P/'front(4).png';proto=P/'Beyond Time.jpeg'
for f,n in [(orig,'Back_Original.png'),(fr,'Front_Original.png'),(proto,'Garment_Prototype.jpg')]:shutil.copy2(f,D/'05_Original_References'/n)
old=P/'RA_RA_Beyond_Time_V1'/'03_Editable_Master';fs=(old/'RA_RA_Beyond_Time_Front_50x60cm_300PPI.svg').read_text();bs=(old/'RA_RA_Beyond_Time_Back_50x60cm_300PPI.svg').read_text()
lettering=re.search(r'<g id="white-lettering">.*?</g>',bs,re.S).group(0);frontbody=re.search(r'(<g id="white-lettering">.*?</g><g id="white-axis">.*?</g>)',fs,re.S).group(1)
ticks=[144,167,191,214,428,454,480,505,531,556,581,607,633,658,846,870,894,919,943,967,991,1015,1039,1063,1087,1111,1134,1158,1181]
xa,ya,xb,yb=105,255,1149,931
mp=D/'03_Editable_Master'/'Moon_Surface_Source_Faithful_V6.png'
moon=Image.open(P/'Moon_Surface_Source_Faithful_V6.png').convert('RGBA');moon.save(mp,icc_profile=icc,compress_level=3);data=base64.b64encode(mp.read_bytes()).decode();del moon;gc.collect()
def line(x1,y1,x2,y2,w=3.2):return f'<path d="M{x1},{y1} L{x2},{y2}" stroke="#FFFFFF" stroke-width="{w}" fill="none"/>'
defs='''<defs><linearGradient id="arcTone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".92"/><stop offset=".47" stop-color="#ffffff" stop-opacity=".23"/><stop offset=".60" stop-color="#ffffff" stop-opacity=".23"/><stop offset="1" stop-color="#ffffff" stop-opacity=".92"/></linearGradient><radialGradient id="endpointGlow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="#fff" stop-opacity=".62"/><stop offset=".48" stop-color="#fff" stop-opacity=".20"/><stop offset=".77" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>'''
geo=['<path id="fading-original-arc" d="M350,350 C479,350 580,466 580,612 C580,756 479,874 350,874" fill="none" stroke="url(#arcTone)" stroke-width="2.35"/>']
for aa,c in [(254,579),(615,920),(217,228),(238,246),(929,936),(944,952),(964,973)]:geo.append(line(350,aa,350,c,3.1))
for aa,c in [(125,333),(367,733),(767,1250)]:geo.append(line(aa,597,c,597,3.6))
for t in ticks:geo.append(line(t,580,t,614,2.1))
geo += [line(750,527,750,579,2.7),line(750,615,750,665,2.7)]
for cx in [350,750]:geo.append(f'<circle cx="{cx}" cy="597" r="17" stroke="#ffffff" stroke-width="3.35" fill="none"/>')
geo.append('<ellipse cx="1237" cy="597" rx="46" ry="15" fill="url(#endpointGlow)" opacity=".30"/><circle id="endpoint-compact-halo" cx="1250" cy="597" r="29" fill="url(#endpointGlow)"/><circle id="endpoint-white-core" cx="1250" cy="597" r="6" fill="#ffffff"/>')
for cx in [1287,1315,1343]:geo.append(f'<circle cx="{cx}" cy="597" r="5.1" fill="#ffffff"/>')
backbody=defs+f'<g id="reconstructed-lunar-surface"><image x="{xa}" y="{ya}" width="{xb-xa}" height="{yb-ya}" xlink:href="data:image/png;base64,{data}"/></g><g id="timeline-vectors">'+''.join(geo)+'</g>'+lettering
head='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';items=[('Front',frontbody,(247,120,1001,1134),9.0),('Back',backbody,(110,111,1355,983),36.0)]
meta={};previews={};cropdetails=[];F=lambda n:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
for side,body,bx,cm in items:
 x0,y0,x1,y1=bx;sw=x1-x0;sh=y1-y0;aw=cm*10;ah=aw*sh/sw;s=aw/sw;tx=(500-aw)/2;ty=(600-ah)/2
 stem=f'RA_RA_Beyond_Time_{side}_50x60cm_300PPI';svg=head+f' width="500mm" height="600mm" viewBox="0 0 500 600"><title>Ra &amp; Ra Beyond Time {side} V6</title><g id="artwork" transform="translate({tx:.8f} {ty:.8f}) scale({s:.10f}) translate({-x0} {-y0})">{body}</g></svg>'; (D/'03_Editable_Master'/f'{stem}.svg').write_text(svg)
 cw=round(cm/2.54*300);ch=round(cw*sh/sw);crop_svg=head+f' width="{cw}" height="{ch}" viewBox="{x0} {y0} {sw} {sh}">{body}</svg>'
 r=Image.open(io.BytesIO(cairosvg.svg2png(bytestring=crop_svg.encode(),output_width=cw,output_height=ch))).convert('RGBA');alpha=r.getchannel('A');r=Image.new('RGBA',r.size,(255,255,255,0));r.putalpha(alpha)
 page=Image.new('RGBA',(W,H),(0,0,0,0));page.paste(r,((W-cw)//2,(H-ch)//2));png=D/'01_Print_PNG'/f'{stem}.png';tif=D/'02_Print_TIFF'/f'{stem}.tif'
 page.save(png,dpi=dpi,icc_profile=icc,compress_level=3);page.save(tif,dpi=dpi,icc_profile=icc,compression='tiff_adobe_deflate');del page;gc.collect()
 bb=alpha.point(lambda v:255 if v>=16 else 0).getbbox();meta[side]={'artwork_box_cm':[cm,round(ah/10,3)],'inked_alpha16_cm':[round((bb[2]-bb[0])*2.54/300,3),round((bb[3]-bb[1])*2.54/300,3)],'artwork_render_px':[cw,ch]}
 for file in [png,tif]:
  with Image.open(file) as ck:
   assert ck.size==(W,H) and ck.mode=='RGBA' and ck.info.get('icc_profile')==icc and abs(ck.info['dpi'][0]-300)<.01;assert ck.getchannel('A').getextrema()==(0,255);print('validated',file.name,file.stat().st_size,flush=True)
 black=Image.new('RGB',r.size,'black');black.paste((255,255,255),(0,0,cw,ch),alpha);pr=black.copy();pr.thumbnail((1800,1800));pr.save(D/'04_Proofs'/f'{side}_Artwork_Detail.jpg',quality=97,icc_profile=icc);previews[side]=pr
 if side=='Back':
  black.save(D/'04_Proofs'/'Back_Full_Print_Resolution_Proof.png',icc_profile=icc,dpi=dpi,compress_level=3)
  def crop(xa,ya,xb,yb):return black.crop(tuple(round(v) for v in ((xa-x0)*cw/sw,(ya-y0)*ch/sh,(xb-x0)*cw/sw,(yb-y0)*ch/sh)))
  for label,rect in [('Left moon / timeline',(125,550,250,645)),('Endpoint / compact light point',(1190,552,1350,642)),('Right crescent / surface detail',(935,325,1060,450)),('Right moon / timeline',(1030,550,1150,645))]:cropdetails.append((label,crop(*rect)))
 del black,r,alpha;gc.collect();print(side,meta[side],flush=True)
sheet=Image.new('RGB',(1840,1450),'#151515');dr=ImageDraw.Draw(sheet);dr.text((40,28),'RA & RA / BEYOND TIME — V6 / 300 PPI',font=F(40),fill='white');dr.text((40,83),'Original artwork vs. reconstructed master • black is for proofing only',font=F(23),fill='#ccc')
for j,(side,_,bx,cm) in enumerate(items):
 yy=140+j*635;dr.text((40,yy),side.upper(),font=F(29),fill='white');original=Image.open(fr if side=='Front' else orig).convert('RGBA').crop(bx);bg=Image.new('RGBA',original.size,(0,0,0,255));bg.alpha_composite(original)
 for i,(lab,im) in enumerate([('Original PNG, composited',bg.convert('RGB')),('V6, rendered production file',previews[side])]):
  xx=40+i*900;dr.text((xx,yy+45),lab,font=F(22),fill='#ccc');im=im.copy();im.thumbnail((860,535));c=Image.new('RGB',(860,535),'black');c.paste(im,((860-im.width)//2,(535-im.height)//2));sheet.paste(c,(xx,yy+80))
sheet.save(D/'04_Proofs'/'Comparison_Proof.jpg',quality=95,icc_profile=icc)
proof=Image.new('RGB',(1800,1480),'#151515');dr=ImageDraw.Draw(proof);dr.text((35,25),'BEYOND TIME / V6 — PRODUCTION DETAIL CROPS',font=F(38),fill='white');dr.text((35,80),'300 PPI output; source-first crater restoration + restrained microdetail.',font=F(23),fill='#ccc')
for i,(lab,im) in enumerate(cropdetails):
 xx=35+(i%2)*885;yy=140+(i//2)*665;dr.text((xx,yy),lab,font=F(25),fill='white');im.thumbnail((850,600));proof.paste(im,(xx,yy+45))
proof.save(D/'04_Proofs'/'Critical_Details_Proof.jpg',quality=96,icc_profile=icc)
manifest={'version':'V6','canvas_cm':[50,60],'canvas_px':[W,H],'ppi':300,'color':'sRGB ICC, RGBA','source':'Original source restoration at 7308 x 4732, with limited high-pass procedural microdetail. Major crater positions retained; added microdetail is synthetic, not recovered photographic data. No new generative AI.','placements':meta,'validation':'PNG/TIFF dimensions, density, ICC, alpha extrema verified.'};(D/'Technical_Manifest.json').write_text(json.dumps(manifest,indent=2))
(D/'READ_ME_FIRST.txt').write_text('''RA & RA / BEYOND TIME V6 — 300 PPI SAMPLING PACKAGE\n\nUse one PNG or TIFF per placement. Canvas 50 x 60 cm, 5906 x 7087 px, 300 PPI, RGBA, embedded sRGB. Transparent margins are intentional. Do not fit artwork to entire canvas. Proposed front 9 x 12.10 cm box, wearer left chest; back 36 x 25.21 cm box, upper centre back. Confirm on physical garment.\n\nBack preserves the original supplied crescent composition, not the V3 AI redraw. White upright serif lettering, technical lines, ticks, open circular markers and three separate trailing dots. The endpoint uses a compact centered white halo with a subtle leftward flare like the original. The lunar texture prioritizes the original source crater positions and silhouettes, with localized restoration, contrast sharpening, interpolation and limited high-pass procedural microdetail at 7308 x 4732 px. Added microdetail is synthetic, not newly recovered lunar photography. The original concept is AI-origin; no new generative AI was used. Front is vector, back hybrid. The SVG contains embedded texture and editable geometry.\n\nUse garment black as negative space. Do not print the black proof backgrounds. For digital print preserve tonal white channel; for screen print prepare machine-specific halftone separations. Validate fine lines, gradient and lunar contrast on actual black fabric; approve physical sample before bulk.\n''');shutil.copy2(__file__,D/'Reconstruction_Script.py');shutil.copy2(P/'texture_v6.py',D/'Lunar_Relief_Script.py')
z=P/'RA_RA_Beyond_Time_V6_300PPI_Vendor_Package.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=3) as zz:
 for f in sorted(D.rglob('*')):
  if f.is_file():zz.write(f,f.relative_to(D.parent))
with zipfile.ZipFile(z) as zz:assert zz.testzip() is None;print('ZIP',len(zz.namelist()),z.stat().st_size,flush=True)
