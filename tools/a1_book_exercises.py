"""Reviewed adaptations of the book's exercise groups to native web controls.

The builder extracts the printed questions and answer key. These adaptations handle
tables, classification, dialogue ordering and open writing without inventing marks
for answers that require human review.
"""
import re

def clean(text):return re.sub(r'\s+',' ',text).strip()

def variants(text):
    text=clean(text)
    values=[text]
    if ' / ' in text:values += [clean(t) for t in text.split(' / ')]
    if ' /' not in text and '/' in text and ' ' not in text:values+=text.split('/')
    # The solution key sometimes presents a complete alternative in parentheses.
    for m in re.finditer(r'\(([^()]+)\)',text):
        base=clean(text[:m.start()]+text[m.end():]);values.append(base)
        if m[1].startswith('or:'):values.append(m[1][3:].strip())
        elif m[1] in ['Sonnabend','Badezimmer','unmodern','Wann','darf']:values.append(m[1])
        elif m[1].startswith(('Wo ','Wie ','Welche ')):values.append(m[1])
        elif m[1] in ['sind Sie','heißen Sie','finden Sie']:
            verb={'sind Sie':'bist du','heißen Sie':'heißt du','finden Sie':'findest du'}[m[1]]
            if verb in base:values.append(base.replace(verb,m[1]))
    return list(dict.fromkeys(t for t in values if t))

def cloze_variants(prompt,answer):
    values=variants(answer)
    bare=re.sub(r'\([^)]*\)','',prompt).strip()
    if bare.count('____')==1:
        before,after=bare.split('____')
        pattern=re.escape(before.strip())+r'\s*(.+?)\s*'+re.escape(after.strip())
        match=re.fullmatch(pattern,answer,flags=re.I)
        if match:values.append(match[1])
        left=re.search(r'([A-Za-zÄÖÜäöüß]+)\s*$',before)
        right=re.match(r'\s*([A-Za-zÄÖÜäöüß]+)',after)
        word=answer.split()[0]
        prefix=left[1] if left else ''
        suffix=right[1] if right else ''
        if prefix and word.lower().startswith(prefix.lower()) and len(word)>len(prefix):values.append(word[len(prefix):])
        if suffix and word.lower().endswith(suffix.lower()) and len(word)>len(suffix):values.append(word[:-len(suffix)])
        if prefix and suffix and word.lower().startswith(prefix.lower()) and word.lower().endswith(suffix.lower()) and len(word)>len(prefix)+len(suffix):
            values.append(word[len(prefix):-len(suffix)])
    return list(dict.fromkeys(t for t in values if t))

def set_items(group,prompts,answers):
    group['items']=[{'number':i+1,'prompt':p} for i,p in enumerate(prompts)]
    group['answers']=answers

def number_word(n):
    small=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
    if n<20:return small[n]
    tens={20:'zwanzig',30:'dreißig',40:'vierzig',50:'fünfzig'}
    return (('ein' if n%10==1 else small[n%10])+'und' if n%10 else '')+tens[n//10*10]

def prepare_groups(groups,lesson):
    tasks=[]
    for g in groups:
        n=g['number'];key=(lesson,n)
        g['instructions']=[s.replace('Jaipur: P – U – N – E','Jaipur: J – A – I – P – U – R') for s in g['instructions']]
        g['taskIndices']=[]
        interaction=None;options=None;word_lists=None;labels=None
        if key==(3,2):
            verbs={'spielen':['spiele','spielst','spielt','spielen','spielt','spielen'],
                   'hören':['höre','hörst','hört','hören','hört','hören'],
                   'studieren':['studiere','studierst','studiert','studieren','studiert','studieren']}
            set_items(g,[f'{pronoun} + {verb} → ____' for verb in verbs for pronoun in ['ich','du','er / es / sie','wir','ihr','sie / Sie']],
                      [form for forms in verbs.values() for form in forms]);interaction='conjugation'
        elif key==(10,4):
            words=['immer','meistens','oft','manchmal','selten','nie']
            set_items(g,['Put the frequency words in order from 100% to 0%.'],[' '.join(words)])
            word_lists=[words];interaction='sequence'
        elif key==(11,1):
            words=['Tomatensuppe','Eis mit Sahne','Rindersteak','Zwiebelsuppe','Obstkuchen','Bratwurst','Schweinebraten','Apfelkuchen']
            set_items(g,words,['Vorspeise','Dessert','Hauptgericht','Vorspeise','Dessert','Hauptgericht','Hauptgericht','Dessert'])
            options=['Vorspeise','Hauptgericht','Dessert'];interaction='category'
        elif key==(11,3):
            ordered=['Guten Tag! Was möchten Sie?','Ich nehme eine Zwiebelsuppe und eine Bratwurst.',
                     'Und was möchten Sie trinken? – Ein Mineralwasser, bitte.','Die Rechnung, bitte!',
                     'Das macht 19 Euro.','20 Euro. Stimmt so.']
            g['instructions']=['Put the dialogue lines in the right order.']
            set_items(g,['Order the restaurant conversation.'],[' '.join(ordered)])
            word_lists=[ordered];interaction='dialogue-order'
        elif key==(19,2):
            set_items(g,['der Bus','die U-Bahn','das Fahrrad','das Taxi','die Straßenbahn','der Zug'],g['answers'])
        elif key==(21,2):
            model=g['items'][:4]
            g['instructions']=g['instructions'][:1]+[i['prompt'] for i in model]+g['instructions'][1:]
            g['items']=g['items'][4:]
        elif key==('TA',2):
            set_items(g,['17','21','36','60','88','99'],g['answers']);g['instructions']=['Write the numbers as words.']
        elif key==('TA',5):
            set_items(g,['____ Stuhl','____ Lampe','____ Handy','____ Kühlschrank','____ Uhr','____ Bild'],g['answers'])
        elif key==('TB',3):
            set_items(g,['8:15','9:30','6:45','12:10','3:50','7:25'],g['answers']);g['instructions']=['Write the times in words.']
        if key in [(8,4),(13,5),(24,5),('TB',6)]:
            set_items(g,[' '.join(g['instructions'])],[re.sub(r'^Model:\s*','',g['solution'])]);interaction='writing'
            g['instructions']=['Use invented details. Compare your writing with the model after your attempt.']
        if key==(9,1):
            labels=[ [('Der Lehrer','Nominativ'),('das Buch','Akkusativ')],
                     [('mein Bruder','Nominativ'),('Den Kuchen','Akkusativ')],
                     [('Meine Mutter','Nominativ'),('einen Fisch','Akkusativ')],
                     [('Die Kinder','Nominativ'),('Milch','Akkusativ')] ]
        elif key==(21,1):
            labels=[[('Die Lehrerin','Nominativ'),('den Schülern','Dativ'),('die Übung','Akkusativ')],
                    [('Ich','Nominativ'),('meiner Schwester','Dativ'),('ein Buch','Akkusativ')],
                    [('Der Kellner','Nominativ'),('dem Gast','Dativ'),('die Rechnung','Akkusativ')]]
        if labels:
            g['answers']=[' | '.join(case for _,case in row) for row in labels];interaction='cases'
        if not g['items']:raise ValueError(f'No exercise items: {key}')
        if len(g['items'])!=len(g['answers']):raise ValueError(f'Questions and answers disagree: {key}')
        for i,(item,answer) in enumerate(zip(g['items'],g['answers'])):
            prompt=item['prompt'];answers=cloze_variants(prompt,answer)
            typ='fill'
            task_interaction=interaction
            if key in [(12,2),(14,2),(21,3)]:
                typ='order';task_interaction='word-order'
            if word_lists:typ='order'
            if options:typ='choice'
            if interaction=='writing' or key==(1,1) and i==5:typ='write'
            if key==(1,1):
                if i==5:prompt='Spell an invented first name.';answer='A – N – N – A';answers=[answer]
                else:answers += [re.sub(r'[\s–-]','',answer),answer.replace('–','-'),answer.replace(' – ',' ')]
                task_interaction='spelling'
            if key==(1,2):
                prompt=['der Apfel → die ____','____ (above)','das ____ (oil)','____ (under)','____ (up)','____ Träume!'][i]
                answers=variants(answer)
            if key==(16,3) and i==5:answers+=['entlang um','entlang, um']
            if key==(19,2):answers+=['Ich fahre '+answer+'.']
            if key==(21,2):answers += ['ihn','ihr','ihn ihr'][i:i+1]
            if key in [(12,1),('TB',3)]:
                hour,minute=map(int,prompt.split(':'))
                official=number_word(hour)+' Uhr'+(' '+number_word(minute) if minute else '')
                answers += [official,'Es ist '+official+'.','Es ist '+answer+'.']
            if key==(24,1):answers.append(answer.split()[1])
            # Do not reject an explicitly open question that the book allows with any job.
            if key==(8,2) and i in [6,11]:
                typ='write';task_interaction='writing'
                answer='Wohnst du in Indien?' if i==6 else 'Ist er Pilot?'
            if key==(8,2) and i==2:answers+=['Wohin gehst du morgen?','Wohin gehst du?']
            task={'type':typ,'question':g['title']+' '+prompt,'prompt':prompt,'answers':answers,
                  'modelAnswer':answer,'group':n,'item':i+1,'interaction':task_interaction or 'answer',
                  'hint':'Compare the meaning and the grammar with the coursebook model.' if typ=='write' else ''}
            if options:task.update(options=options,answer=options.index(answer))
            if labels:task['labels']=[{'text':phrase,'answer':case} for phrase,case in labels[i]]
            if typ=='order':task['words']=word_lists[i] if word_lists else answer.split()
            if 'points' in g:task['points']=g['points']/len(g['items'])
            g['taskIndices'].append(len(tasks));tasks.append(task)
    return tasks
