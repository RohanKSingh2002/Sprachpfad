"""Build the website's A1 course from the user's coursebook, without publishing the PDF.

Run with Python plus pdfplumber: python tools/build_a1_book.py
The PDF stays in the ignored Refrence Materials directory. Only structured lesson
content is written into data/. Text, tables, exercises and solutions are extracted
separately so the website remains usable on small screens and with a keyboard.
"""
from pathlib import Path
import json
import re
import hashlib
import pdfplumber
from a1_book_exercises import prepare_groups

ROOT = Path(__file__).resolve().parent.parent
PDF = ROOT / 'Refrence Materials/Sprachpfad-A1-Kursbuch.pdf'
OUT = ROOT / 'data/a1-course.json'
STARTS = [5,9,12,16,20,24,28,33,40,44,47,51,57,61,67,71,76,79,83,88,91,95,99,103]
ENDS = [8,11,15,19,23,27,32,36,43,46,50,56,60,64,70,75,78,82,87,90,94,98,102,105]
TITLES = ['Hallo!', 'Tage, Monate, Jahreszeiten', 'Ich wohne in Jaipur', 'Wer bist du?',
          'Beruf und Sprachen', 'Meine Familie', 'Dinge und Daten', 'Fragen und Hobbys',
          'Essen und Trinken', 'Nein, danke!', 'Im Restaurant', 'Uhrzeit und Alltag',
          'Wohnen', 'Modalverben', 'Gesundheit', 'Akkusativ – Pronomen und Präpositionen',
          'Imperativ', 'Dativ', 'Präpositionen mit Dativ', 'Präteritum – war und hatte',
          'Dativ und Akkusativ zusammen', 'Wo oder wohin?', 'Farben und Kleidung',
          'Datum und Himmelsrichtungen']
ENGLISH = ['Hello!','Days, months and seasons','Where I live','Who are you?',
           'Jobs and languages','My family','Things and personal details','Questions and hobbies',
           'Food and drink','No, thank you!','At the restaurant','Time and daily life',
           'At home','Modal verbs','Health','Accusative pronouns and prepositions',
           'The imperative','The dative','Dative prepositions','The past: war and hatte',
           'Dative and accusative together','Where or where to?','Colours and clothes',
           'Dates and compass directions']

def clean(text):
    return re.sub(r'\s+', ' ', str(text or '')).strip()

def line_text(chars, gaps=False):
    """Keep spaces and the printed answer gaps, whose borders contain no PDF text."""
    chars = sorted(chars, key=lambda c: c['x0'])
    text = ''
    previous = None
    for char in chars:
        if previous is not None and char['x0'] - previous['x1'] > 2:
            text += ' ____ ' if gaps and char['x0'] - previous['x1'] > 25 else ' '
        text += char['text']
        previous = char
    return clean(text)

def lines(page, x0=50, x1=545, top=49, bottom=794, gaps=False):
    region = page.crop((x0, top, x1, bottom))
    result = []
    for line in region.extract_text_lines(return_chars=True):
        chars = line['chars']
        result.append({**{k: line[k] for k in ['x0','x1','top','bottom']},
                       'size': max(c['size'] for c in chars),
                       'text': line_text(chars, gaps), 'chars': chars})
    return result

def join_lines(items):
    return clean(' '.join(item['text'] for item in items))

def answers_from_pdf(doc):
    keys = {}
    current = group = None
    for page in doc.pages[117:122]:
        for x0,x1 in [(50,291),(305,545)]:
            for line in lines(page,x0,x1):
                text = line['text']
                m = re.match(r'Lektion (\d+) ·', text)
                t = re.match(r'Test ([ABC]) ·', text)
                if m or t:
                    current = 'L'+m[1] if m else 'T'+t[1]
                    group = None
                elif re.fullmatch(r'Ü?\d+', text) and line['size'] > 8.5:
                    group = int(text.lstrip('Ü'))
                    keys[(current,group)] = ''
                elif current and group and line['size'] < 8.5:
                    keys[(current,group)] += ' '+text
    return {key: clean(value) for key,value in keys.items()}

def numbered_answers(text):
    matches = list(re.finditer(r'(?:^|\s)(\d{1,2})\.\s+',text))
    selected = []
    for match in matches:
        if int(match[1]) == len(selected)+1:
            selected.append(match)
    if not selected:
        return [text] if text else []
    return [text[m.end(): selected[i+1].start() if i+1 < len(selected) else len(text)].strip()
            for i,m in enumerate(selected)]

def answer_variants(answer):
    answer = clean(answer)
    values = [answer]
    if ' / ' in answer:
        values += [a.strip() for a in answer.split(' / ')]
    for m in re.finditer(r'\((?:or:\s*)?([^()]+)\)',answer):
        base = clean(answer[:m.start()] + answer[m.end():])
        values.append(base)
        if not any(word in m[1] for word in ['any ', 'she', 'they', 'word']):
            values.append(m[1])
    if answer.startswith('Model: '):
        values = [answer[7:]]
    return list(dict.fromkeys(value for value in values if value))

def native_blocks(page, region_lines, top, bottom):
    tables = [t for t in page.find_tables() if t.bbox[1]>=top-1 and t.bbox[3]<=bottom+1]
    events=[]
    for table in tables:
        events.append((table.bbox[1], {'type':'table','rows':[[clean(cell) for cell in row] for row in table.extract() if any(clean(cell) for cell in row)]}))
    for line in region_lines:
        if not top <= line['top'] < bottom:
            continue
        if any(t.bbox[1]-1 <= line['top'] and line['bottom'] <= t.bbox[3]+1 for t in tables):
            continue
        text=line['text']
        if not text or text.startswith('Notebook:') or re.match(r'^[ABCD] · ',text):
            continue
        kind='heading' if line['size']>=10.5 or 8.15<=line['size']<=8.35 else 'paragraph'
        if text.startswith('• '): kind='bullet';text=text[2:]
        if re.match(r'\d+\. ',text): kind='bullet';text=re.sub(r'^\d+\. ','',text)
        if re.match(r'^(?:[AB]|Kellner|Gast): ',text):kind='dialogue'
        events.append((line['top'],{'type':kind,'text':text,'_bottom':line['bottom'],'_left':line['x0']}))
    blocks=[]
    for y,block in sorted(events,key=lambda e:e[0]):
        if block['type']=='paragraph' and blocks and blocks[-1]['type'] in ['paragraph','bullet','dialogue'] and y-blocks[-1].get('_bottom',-100)<7:
            blocks[-1]['text']+=' '+block['text'];blocks[-1]['_bottom']=block['_bottom']
        else: blocks.append(block)
    for block in blocks:
        block.pop('_bottom',None);block.pop('_left',None)
        if 'text' in block:
            block['text']=block['text'].replace('Jaipur: P – U – N – E','Jaipur: J – A – I – P – U – R')
            block['text']=block['text'].replace('25. (zwölfte)','25. (fünfundzwanzigste)').replace('25. (zwölften)','25. (fünfundzwanzigsten)')
    return blocks

def vocab_rows(page, start, end, heading):
    boundaries=sorted(set(round(e['top'],3) for e in page.edges if e['orientation']=='h'
                         and abs(e['x0']-51.0236)<1 and 230<e['width']<240
                         and start<e['top']<end))
    previous=start
    rows=[]
    for boundary in boundaries:
        row=[]
        for left,right in [(51,287.77),(287.78,544.28)]:
            chars=[c for c in page.chars if left<=c['x0']<right and previous<=c['top']<boundary
                   and 9<=c['size']<10.1]
            by_y={}
            for c in chars: by_y.setdefault(round(c['top'],1),[]).append(c)
            row.append(clean(' '.join(line_text(cs) for _,cs in sorted(by_y.items()))))
        if all(row):
            headings=[l['text'] for l in lines(page,top=start,bottom=boundary) if 7.9<l['size']<8.1]
            if headings: heading=headings[-1]
            rows.append({'de':row[0],'en':row[1],'group':heading})
        previous=boundary
    return rows,heading

def noun_entry(raw,meaning):
    raw=clean(raw)
    is_noun=bool(re.match(r'^(der|die|das) ',raw))
    base=re.sub(r',\s*[^/]+$', '', raw) if is_noun and ',' in raw else re.sub(r'\s*\((?:Sg\.|Pl\.)\)','',raw)
    entry={'de':base,'en':meaning}
    if '(Sg.)' in raw:entry['pl']='-'
    elif '(Pl.)' in raw:entry['pl']='pl'
    elif is_noun and ',' in raw:
        suffix=raw.split(',',1)[1].strip()
        stem=re.sub(r'^(der|die|das) ','',base)
        if suffix.startswith('¨'):
            matches=list(re.finditer(r'au|[aouAOU]',stem))
            if matches:
                m=matches[-1];stem=stem[:m.start()]+{'au':'äu','a':'ä','o':'ö','u':'ü','A':'Ä','O':'Ö','U':'Ü'}[m[0]]+stem[m.end():]
            suffix=suffix[1:]
        entry['pl']=stem+suffix[1:] if suffix.startswith('-') else suffix
    return entry

def parse_exercises(doc,start,end,is_test=False):
    groups=[];current=None
    for pn in range(start,end+1):
        page=doc.pages[pn-1]
        for line in lines(page,gaps=True):
            text=line['text']
            m=re.match(r'Ü(\d+) · (.+)',text) if not is_test else re.match(r'(\d+) · (.+?)\s*\((\d+) Punkte\)',text)
            if m and line['size']>10:
                current={'number':int(m[1]),'title':m[2],'instructions':[],'items':[],'page':pn}
                if is_test:current['points']=int(m[3])
                groups.append(current);continue
            if not current:continue
            if line['size']>12 or text.startswith('D ·'):continue
            numbered=re.match(r'^(\d+)\.\s+(.+)',text)
            if numbered and line['x0']<65:
                current['items'].append({'number':int(numbered[1]),'prompt':numbered[2]})
            elif current['items'] and line['x0']>=64 and line['size']<10:
                current['items'][-1]['prompt']+=' '+text
            else:
                current['instructions'].append(text)
    return groups

def main():
    previous=json.loads(OUT.read_text(encoding='utf-8'))
    meanings=json.loads((ROOT/'tools/a1_book_meanings.json').read_text(encoding='utf-8'))
    if previous.get('format')=='coursebook' and not previous.get('topics'):
        legacy=ROOT/'hosting/cloudflare/dist/data/a1-course.json'
        if legacy.exists():previous=json.loads(legacy.read_text(encoding='utf-8'))
    course={key:value for key,value in previous.items() if key in ['test','weeks','coreHours','reviewHours','exam','assessmentNote','readiness']}
    course.update(id='a1',version=2,sequenceVersion=3,format='coursebook',title='Mein Kursbuch A1',updated='2026-11-28',
                  lessonOrder=list(range(1001,1025)),support={},topics=previous.get('topics',[]),modules=[],lessons=[])
    retired=set(previous.get('retiredWords',[]))
    legacy_path=ROOT/'hosting/cloudflare/dist/data/a1-course.json'
    legacy=json.loads(legacy_path.read_text(encoding='utf-8')) if legacy_path.exists() else previous
    if legacy.get('format')!='coursebook':
        retired.update(w['de'] for lesson in legacy.get('lessons',[]) for w in lesson['vocab'])
    course['retiredWords']=sorted(retired)
    report=[]
    with pdfplumber.open(PDF) as doc:
        solutions=answers_from_pdf(doc)
        for number,(start,end,title,en) in enumerate(zip(STARTS,ENDS,TITLES,ENGLISH),1):
            section='header';vocab=[];blocks={'grammar':[],'examples':[]};goals=[];subheading='';vocab_heading=''
            for pn in range(start,end+1):
                page=doc.pages[pn-1];page_lines=lines(page)
                boundaries=[(49,section)]
                for line in page_lines:
                    text=line['text']
                    if text.startswith('A · Wortschatz'):boundaries.append((line['bottom']+1,'vocab'))
                    elif text.startswith('B · Grammatik'):boundaries.append((line['bottom']+1,'grammar'))
                    elif text.startswith('C · Sätze') or text=='C · Dialog':boundaries.append((line['bottom']+1,'examples'))
                    elif text.startswith('D · Übungen'):boundaries.append((line['top']-1,'exercises'))
                boundaries.append((794,None))
                for idx,(top,section) in enumerate(boundaries[:-1]):
                    bottom=boundaries[idx+1][0]
                    if section=='header':
                        for line in page_lines:
                            if not top<=line['top']<bottom:continue
                            if 9.9<line['size']<10.1:subheading=line['text']
                        # Goals are printed in two columns; read each column in order.
                        for left,right in [(60,295),(300,535)]:
                            for line in lines(page,left,right,top,bottom):
                                if line['text'].startswith('• '):goals.append(line['text'][2:])
                                elif goals and 9<line['size']<9.9 and line['x0']>=76:goals[-1]+=' '+line['text']
                    elif section=='vocab':
                        rows,vocab_heading=vocab_rows(page,top,bottom,vocab_heading);vocab+=rows
                    elif section in blocks:
                        blocks[section]+=native_blocks(page,page_lines,top,bottom)
                section=boundaries[-2][1]
            groups=parse_exercises(doc,start,end)
            tasks=[]
            for group in groups:
                group['solution']=solutions.get(('L'+str(number),group['number']),'')
                group['answers']=numbered_answers(group['solution'])
                report.append({'lesson':number,'group':group['number'],'prompts':len(group['items']), 'answers':len(group['answers']),
                               'title':group['title'],'items':group['items'],'instructions':group['instructions'],'solutions':group['answers']})
            tasks=prepare_groups(groups,number)
            examples=[]
            for block in blocks['examples']:
                if block['type'] in ['paragraph','bullet','dialogue']:
                    text=re.sub(r'^(?:[AB]|Kellner|Gast):\s*','',block['text'])
                    if text!='…' and not text.startswith('HINWEIS'):
                        pair=re.split(r' – (?=(?:Today|On|In|My|Our|Her|His|Is|The|I|We|You|He|She|They|At|Do|Does|Are|Can|There|That|This|It)\b)',text,maxsplit=1)
                        examples.append({'de':pair[0],'en':pair[1] if len(pair)>1 else ''})
            if len(meanings[str(number)])!=len(examples):
                raise ValueError(f'Translation alignment changed in lesson {number}: {len(examples)} examples')
            for example,meaning in zip(examples,meanings[str(number)]):
                if not example['en']:example['en']=meaning
            entries=[]
            for row in vocab:
                for raw in re.split(r'\s*/\s*(?=(?:der|die|das) )',row['de']):entries.append(noun_entry(raw,row['en']))
            grammar_tables=[b['rows'] for b in blocks['grammar'] if b['type']=='table']
            course['lessons'].append({'id':1000+number,'bookNumber':number,'germanTitle':title,'title':en,
                'intro':subheading,'outcomes':goals,'module':1 if number<=8 else 2 if number<=14 else 3,
                'preview':20<=number<=23,'pages':[start,end], 'vocabRows':vocab,'vocab':entries,
                'grammar':blocks['grammar'],'exampleBlocks':blocks['examples'],'examples':examples,'exerciseGroups':groups,
                'table':{'head':grammar_tables[0][0] if grammar_tables else [],'rows':grammar_tables[0][1:] if grammar_tables else []},
                'rules':[b['text'] for b in blocks['grammar'] if b['type']=='paragraph'],'tasks':tasks})
        tests=[]
        for letter,start,end,total,minutes in [('A',37,38,50,45),('B',65,65,50,45),('C',106,107,60,60)]:
            groups=parse_exercises(doc,start,end,True)
            for group in groups:
                group['solution']=solutions.get(('T'+letter,group['number']),'')
                group['answers']=numbered_answers(group['solution'])
                report.append({'test':letter,'group':group['number'],'prompts':len(group['items']), 'answers':len(group['answers']),
                               'title':group['title'],'items':group['items'],'instructions':group['instructions'],'solutions':group['answers']})
            tasks=prepare_groups(groups,'T'+letter)
            tests.append({'id':letter,'title':'Test '+letter,'minutes':minutes,'total':total,'groups':groups,'tasks':tasks,'pages':[start,end]})
        grammar=[]
        for page in doc.pages[107:111]:grammar+=native_blocks(page,lines(page),49,794)
        course['book']={'source':'Sprachpfad A1 · Mein Kursbuch','sourceHash':hashlib.sha256(PDF.read_bytes()).hexdigest(),
                        'pageCount':122,'exerciseGroupCount':103,'tests':tests,'grammar':grammar,
                        'introduction':'Follow the coursebook in order. Learn the words with their articles and plurals, study the grammar and examples, then practise with the exercises. Use invented details in personal writing.'}
        course['book']['letterAudio']=dict(zip(list('ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ')+['ß'],
            ['Ah','Beh','Zeh','Deh','Eh','Eff','Geh','Hah','Ih','Jott','Kah','Ell','Emm','Enn','Oh','Peh','Kuh','Err','Ess','Teh','Uh','Fau','Weh','Iks','Ypsilon','Zett','Äh','Öh','Üh','Eszett']))
        for n,(letter,title,first,last) in enumerate([('A','Erste Kontakte',1,8),('B','Alltag',9,14),('C','Grammatik vertiefen',15,24)],1):
            course['modules'].append({'id':100+n,'letter':letter,'title':title,'lessonIds':list(range(1000+first,1001+last)),
                                     'bookTest':letter,'goals':[f'Lessons {first}–{last} from Mein Kursbuch A1.'],'hours':48,'topics':[]})
        course['book']['contentVersion']=hashlib.sha256(json.dumps(
            [lesson['tasks'] for lesson in course['lessons']]+[test['tasks'] for test in tests],
            ensure_ascii=False,sort_keys=True).encode()).hexdigest()
    OUT.write_text(json.dumps(course,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    documentation=['# A1 course: Mein Kursbuch A1','',
        'Updated 2026-11-28. The supplied 122-page coursebook replaces the previous A1 lesson sequence. The PDF remains a private authoring source; the website publishes structured content, with no course download link.','',
        '## Structure','',
        '24 lessons in the exact book order, 103 exercise groups and three coursebook tests. Vocabulary, full grammar tables, tips, examples and translation drills follow the book. Optional English meanings support the existing sentence-practice features.','',
        '| Lesson | Title | Source pages | Exercise groups |','| --- | --- | --- | --- |']
    documentation += [f"| {l['bookNumber']} | {l['germanTitle']}{' (A2 Preview)' if l['preview'] else ''} | {l['pages'][0]}–{l['pages'][1]} | {len(l['exerciseGroups'])} |" for l in course['lessons']]
    documentation += ['', '## Coursebook tests','',
        '- Teil A, lessons 1–8: Test A, 50 points, about 45 minutes.',
        '- Teil B, lessons 9–14: Test B, 50 points, about 45 minutes.',
        '- Teil C, lessons 15–24: Test C, 60 points, about 60 minutes.','',
        'Objective answers are checked against the reviewed solutions, with accepted alternatives. Open writing uses a model and learner review. Test B writing points are self-assessed and displayed separately from automatic marks. These are coursebook checks; the separate mock examination remains available.','',
        '## References and corrections','',
        'The grammar reference comes from pages 108–111. The searchable A–Z reference contains the vocabulary-box entries with links back to their lessons. Individual alphabet buttons and the existing alphabet video are retained. Audio uses the existing shared voice and playback-speed system.','',
        'Corrected two printed examples: page 7 pairs Jaipur with the spelling of Pune; page 111 pairs the date 25 September with the word twelfth. The website uses the corresponding correct forms.','',
        '## Progress','',
        'The new lessons use IDs 1001–1024, checkpoints use 101–103, and the course version is 2. Saved results from the previous A1 IDs remain separate. Earlier links return to the new A1 overview. Known-word history for retired vocabulary is retained. Drafts, individual answers and retries are saved on the current device within the active learner scope. Completion scores continue through the existing progress system. A content hash prevents attempts from a different exercise revision being applied to new items.','',
        'The existing 8-, 16- and 24-week pace settings schedule 24 lessons plus three checkpoints. Lessons 20–23 retain the book’s A2 Preview labels.','',
        '## Authoring and verification','',
        'Run `python tools/build_a1_book.py` with pdfplumber installed and the private PDF in Refrence Materials. Exercise adaptations are in `tools/a1_book_exercises.py`; optional English meanings are in `tools/a1_book_meanings.json`. The older A1 generator refuses to overwrite this course.','',
        'Run `node tools/check_a1_book.mjs`, `node tools/check_course_plan.mjs`, `node tools/check_sentence_study.mjs`, `node tools/check_practice.mjs` and `node tools/check_audio_speed.mjs`. Browser checks cover all 24 lessons, all three tests, complete attempts, answer restoration, selective retries, sentence saving and ratings, references, mobile layouts, themes and the existing app pages.','']
    (ROOT/'docs/A1-CURRICULUM.md').write_text('\n'.join(documentation),encoding='utf-8')
    audit=ROOT/'tmp/pdfs/a1-coursebook-review/exercise-audit.json'
    audit.parent.mkdir(parents=True,exist_ok=True)
    audit.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'lessons':len(course['lessons']),'groups':sum(len(l['exerciseGroups']) for l in course['lessons']),
                      'vocabularyRows':sum(len(l['vocabRows']) for l in course['lessons']),
                      'grammarBlocks':sum(len(l['grammar']) for l in course['lessons']), 'audit':str(audit)}))

if __name__=='__main__':main()
