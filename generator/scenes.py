# Illustration system: one 400x300 stage per treatment. Markup is the END state; assets/anim.js animates from the "before" state.
TOOTH="M60 40C40 40 30 60 32 90C34 120 44 140 48 170C52 200 56 230 68 230C82 230 80 180 100 180C120 180 118 230 132 230C144 230 148 200 152 170C156 140 166 120 168 90C170 60 160 40 140 40C122 40 114 50 100 50C86 50 78 40 60 40Z"
STAR="M0-11Q0 0 11 0Q0 0 0 11Q0 0-11 0Q0 0 0-11Z"
def sparks(pts): return ''.join(f'<g transform="translate({x},{y}) scale({s})"><path class="sp" d="{STAR}"/></g>' for x,y,s in pts)
XS=[116,158,200,242,284]
def row(inner=lambda i:''): return ''.join(f'<g class="tk"><rect class="t" x="{x-18}" y="112" width="36" height="58" rx="12"/>{inner(x)}</g>' for x in XS)
def big(inner): return f'<g transform="translate(100,22)">{inner}</g>'
def svg(name,label,inner): return f'<svg class="scene" data-scene="{name}" viewBox="0 0 400 300" role="img" aria-label="{label}">{inner}</svg>'

S={}
S['aligners']=svg('aligners','Clear aligner tray straightening a row of teeth',
 row()+'<rect class="tray" x="86" y="100" width="228" height="82" rx="26"/>'+sparks([(70,84,1),(332,96,.7),(318,206,.9)]))
S['braces']=svg('braces','Braces and a wire straightening a row of teeth',
 row(lambda x:f'<rect class="br" x="{x-7}" y="134" width="14" height="14" rx="4"/>')+'<path class="wire" pathLength="1" d="M94 141H306"/>'+sparks([(74,92,.9),(330,200,.8)]))
S['rootcanal']=svg('rootcanal','A tooth being cleaned inside, sealed and capped with a crown',
 big(f'<path class="t" d="{TOOTH}"/><g class="pulp"><path class="canal" pathLength="1" d="M100 92C82 104 70 160 68 214"/><path class="canal" pathLength="1" d="M100 92C118 104 130 160 132 214"/><circle class="chamber" cx="100" cy="94" r="17"/></g><path class="cap" d="M33 96C29 62 40 37 60 37C78 37 86 47 100 47C114 47 122 37 140 37C160 37 171 62 167 96Z"/>')+sparks([(84,70,.9),(322,60,.7)]))
S['implant']=svg('implant','An implant post placed in the gum and a new crown fitted on top',
 '<rect class="t" x="92" y="92" width="62" height="92" rx="20"/><rect class="t" x="246" y="92" width="62" height="92" rx="20"/><rect class="gum" x="56" y="172" width="288" height="72" rx="26"/>'
 '<g class="screw"><rect x="189" y="176" width="22" height="54" rx="7"/><path d="M189 190h22M189 202h22M189 214h22"/></g><rect class="t crown" x="169" y="92" width="62" height="86" rx="20"/>'+sparks([(200,62,1),(336,110,.7)]))
S['whitening']=svg('whitening','A stained tooth turning bright white',
 '<defs><clipPath id="wclip"><path transform="translate(100,22)" d="'+TOOTH+'"/></clipPath></defs>'+big(f'<path class="t wt" d="{TOOTH}"/>')+'<g clip-path="url(#wclip)"><g transform="skewX(-18)"><rect class="sweep" x="60" y="-20" width="46" height="340"/></g></g>'+sparks([(92,78,1.1),(308,62,.8),(318,176,1),(86,196,.7)]))
S['filling']=svg('filling','A cavity being replaced by a tooth-coloured filling',
 big(f'<path class="t" d="{TOOTH}"/><circle class="patch" cx="122" cy="88" r="17"/><circle class="cavity" cx="122" cy="88" r="17" opacity="0"/>')+'<g transform="translate(292,214)"><g class="badge"><circle r="24"/><path d="M-10 0l7 8 13-15"/></g></g>')
S['gum']=svg('gum','Swollen gums becoming healthy after a cleaning',
 big(f'<path class="t" d="{TOOTH}"/><rect class="gum gm" x="-46" y="156" width="292" height="96" rx="34"/>'+''.join(f'<circle class="tartar" cx="{x}" cy="{y}" r="6" opacity="0"/>' for x,y in [(44,150),(72,156),(128,156),(156,150)]))+sparks([(84,64,1),(322,84,.8)]))
S['emergency']=svg('emergency','A cracked, painful tooth being seen the same day',
 '<circle class="ring" cx="200" cy="150" r="96" opacity="0"/><circle class="ring" cx="200" cy="150" r="120" opacity="0"/>'+big(f'<path class="t" d="{TOOTH}"/><path class="crack" pathLength="1" d="M104 50l-10 26 16 14-12 24 10 18"/>')+'<g transform="translate(300,84)"><g class="pill"><rect x="-58" y="-20" width="116" height="40" rx="20"/><text y="6" text-anchor="middle">Seen today</text></g></g>')

BY_SLUG={'services/invisible-aligners':'aligners','services/orthodontic-treatment':'braces','services/root-canal-treatment':'rootcanal','services/dental-implants':'implant','services/teeth-whitening':'whitening','services/cavity-treatment':'filling','services/gum-disease-treatment':'gum','services/teeth-cleaning-scaling':'gum','services/emergency-dental-care':'emergency'}

# scroll story: 7 teeth on a gentle arch
SX=[62+i*66 for i in range(7)]
def sy(i): return 96+(i-3)**2*5
STORY='<svg class="scene story-svg" viewBox="0 0 520 280" role="img" aria-label="Crooked teeth moving into a straight line">'+\
 ''.join(f'<rect class="ghost" x="{x-24}" y="{sy(i)}" width="48" height="76" rx="16"/>' for i,x in enumerate(SX))+\
 ''.join(f'<g class="st"><rect class="t" x="{x-24}" y="{sy(i)}" width="48" height="76" rx="16"/></g>' for i,x in enumerate(SX))+\
 '<path class="stray" d="M24 150C24 96 150 74 260 74C370 74 496 96 496 150C496 216 370 196 260 196C150 196 24 216 24 150Z" opacity="0"/>'+\
 '<path class="swire" pathLength="1" d="M40 '+str(sy(0)+38)+'C150 '+str(sy(3)+30)+' 370 '+str(sy(3)+30)+' 480 '+str(sy(6)+38)+'"/>'+\
 '<rect class="scan" x="20" y="60" width="6" height="170" rx="3" opacity="0"/>'+sparks([(48,62,1),(474,58,.8),(260,232,.9)])+'</svg>'
