import {type FormEvent, useState, useEffect} from 'react'
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage, extractTextFromPdf} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions} from "../../constants";

const Upload = () => {
    const { auth, isLoading, fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();

    useEffect(() => {
        if(!isLoading && !auth.isAuthenticated) navigate('/auth?next=/upload', { replace: true });
    }, [isLoading, auth.isAuthenticated, navigate])

    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleFileSelect = (file: File | null) => {
        setFile(file)
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        setIsProcessing(true);

        try {
            const uuid = generateUUID();
            setStatusText('Extracting resume text...');

            // 1. Kick off text extraction IMMEDIATELY
            const textPromise = extractTextFromPdf(file);

            // 2. Kick off uploads to Puter fs in parallel (we don't await them yet)
            const uploadPdfPromise = fs.upload([file]);
            const imageProcessPromise = convertPdfToImage(file).then(imageFile => {
                if (imageFile.file) return fs.upload([imageFile.file]);
                return null;
            });

            // 3. Wait for the text so we can hit the AI as fast as possible
            const resumeText = await textPromise;
            if (!resumeText || !resumeText.trim()) {
                setStatusText('Error: Failed to extract text from resume');
                return;
            }

            setStatusText('Analyzing resume...');

            // 4. Hit the AI immediately!
            const feedbackPromise = ai.feedback(
                resumeText,
                prepareInstructions({ jobTitle, jobDescription })
            );

            // 5. Wait for everything to finish (AI + Uploads)
            const [uploadedFile, uploadedImage, feedback] = await Promise.all([
                uploadPdfPromise,
                imageProcessPromise,
                feedbackPromise
            ]);

            if (!uploadedFile) throw new Error('Failed to upload file');
            if (!uploadedImage) throw new Error('Failed to upload image');
            if (!feedback) throw new Error('Failed to analyze resume');

            let feedbackText = typeof feedback.message.content === 'string'
                ? feedback.message.content
                : feedback.message.content[0].text;

            // Robust JSON extraction
            const startIndex = feedbackText.indexOf('{');
            const endIndex = feedbackText.lastIndexOf('}');
            
            if (startIndex === -1 || endIndex === -1) {
                throw new Error("Invalid AI response: Missing JSON structure.");
            }
            
            let parsedFeedback;
            try {
                parsedFeedback = JSON.parse(feedbackText.substring(startIndex, endIndex + 1));
            } catch (err: any) {
                console.error("Raw AI Output:", feedbackText);
                throw new Error("AI returned malformed data. Please try again. Details: " + err.message);
            }

            const data = {
                id: uuid,
                resumePath: uploadedFile.path,
                imagePath: uploadedImage.path,
                companyName, jobTitle, jobDescription,
                feedback: parsedFeedback,
            }
            
            await kv.set(`resume:${uuid}`, JSON.stringify(data));
            
            setStatusText('Analysis complete, redirecting...');
            navigate(`/resume/${uuid}`);
        } catch (error: any) {
            console.error(error);
            setStatusText(`Error: ${error.message || String(error)}`);
        }
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if(!form) return;
        const formData = new FormData(form);

        const companyName = formData.get('company-name') as string;
        const jobTitle = formData.get('job-title') as string;
        const jobDescription = formData.get('job-description') as string;

        if(!file) return;

        handleAnalyze({ companyName, jobTitle, jobDescription, file });
    }

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>
                    {isProcessing ? (
                        <>
                            <h2>{statusText}</h2>
                            <img src="/images/resume-scan.gif" className="w-full" />
                        </>
                    ) : (
                        <h2>Drop your resume for an ATS score and improvement tips</h2>
                    )}
                    {!isProcessing && (
                        <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                            <div className="form-div hover:-translate-y-1 transition-transform duration-300">
                                <label htmlFor="company-name" className="font-semibold">Company Name</label>
                                <input type="text" name="company-name" placeholder="E.g. Google, Microsoft" id="company-name" required className="focus:ring-2 focus:ring-[#606beb] transition-all" />
                            </div>
                            <div className="form-div hover:-translate-y-1 transition-transform duration-300">
                                <label htmlFor="job-title" className="font-semibold">Job Title</label>
                                <input type="text" name="job-title" placeholder="E.g. Software Engineer" id="job-title" required className="focus:ring-2 focus:ring-[#606beb] transition-all" />
                            </div>
                            <div className="form-div hover:-translate-y-1 transition-transform duration-300">
                                <label htmlFor="job-description" className="font-semibold">Job Description</label>
                                <textarea rows={5} name="job-description" placeholder="Paste the job description here..." id="job-description" required className="focus:ring-2 focus:ring-[#606beb] transition-all" />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>

                            <button className="primary-button" type="submit">
                                Analyze Resume
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}
export default Upload
