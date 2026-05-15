import { type FormEvent, useState } from 'react'
import Navbar from "~/Components/Navbar";
import FileUploader from "~/Components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2image";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions} from "../../Constants";

const Upload = () => {
    const {auth, isLoading, fs, ai, kv}= usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    const handleAnalyze = async ({companyName, jobTitle, jobDescription, file}:{companyName: string, jobTitle: string, jobDescription: string, file: File })=> {
        setIsProcessing(true);
        setStatusText('Uploading the file....');
        const uploadedFile = await fs.upload([file]);

        if (!uploadedFile) return setStatusText('Error failed to upload file')
        setStatusText('Converting to image...');
        const imageFile= await convertPdfToImage(file);
        if(!imageFile.file) return setStatusText('Error: failed to convert PDF to image...');

        setStatusText('Uploading the image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if (!uploadedImage) return setStatusText('Error failed to upload image')
        setStatusText('Preparing data...');

        const uuid= generateUUID();
        const data={
            id:uuid,
            resumePath: uploadedFile.path,
            imagePath:uploadedImage.path,
            companyName,jobTitle,jobDescription,
            feedback: '',
        }
        await kv.set(`resume:${uuid}`, JSON.stringify(data));
        setStatusText('Analyzing...');

        const feedback= await ai.feedback(
            uploadedFile.path,
            prepareInstructions({jobTitle, jobDescription})
        )
    if(!feedback) return setStatusText('Error: Failed to analyze resume');
    const feedbackText= typeof feedback.message.content==='string'
        ? feedback.message.content
        : feedback.message.content[0].text;

    data.feedback=JSON.parse(feedbackText);
    await kv.set(`resume:${uuid}`, JSON.stringify(data) );
    setStatusText('Analysis complete, redirecting...');
        console.log(data)

    }

    // ✅ File select handler
    const handleFileSelect = (selectedFile: File | null) => {
        setFile(selectedFile);
    };

    // ✅ Form submit handler
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const form = e.currentTarget; // ✅ correct
        const formData = new FormData(form);

        // ✅ names match with input fields
        const companyName = formData.get('companyName') as string;
        const jobTitle = formData.get('jobTitle') as string;
        const jobDescription = formData.get('jobDescription')as string;

       if(!file) return;

       handleAnalyze({companyName, jobDescription,jobTitle,file})

        // ✅ UI state update
        setIsProcessing(true);
        setStatusText("Analyzing your resume...");
    };

    return (
        <main className="bg-[url('/images/bg-main.svg')] bg-cover min-h-screen">
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>

                    {isProcessing ? (
                        <>
                            <h2>{statusText}</h2>
                            <img
                                src="/images/resume-scan.gif"
                                className="w-full"
                                alt="Processing"
                            />
                        </>
                    ) : (
                        <h2>Drop your resume for ATS score and improvement tips</h2>
                    )}

                    {!isProcessing && (
                        <form
                            id="upload-form"
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-4 mt-8"
                        >
                            {/* Company Name */}
                            <div className="form-div">
                                <label htmlFor="companyName">Company Name</label>
                                <input
                                    type="text"
                                    name="companyName"
                                    id="companyName"
                                    placeholder="Company name"
                                    required
                                />
                            </div>

                            {/* Job Title */}
                            <div className="form-div">
                                <label htmlFor="jobTitle">Job Title</label>
                                <input
                                    type="text"
                                    name="jobTitle"
                                    id="jobTitle"
                                    placeholder="Job Title"
                                    required
                                />
                            </div>

                            {/* Job Description */}
                            <div className="form-div">
                                <label htmlFor="jobDescription">Job Description</label>
                                <textarea
                                    rows={5}
                                    name="jobDescription"
                                    id="jobDescription"
                                    placeholder="Job Description"
                                    required
                                />
                            </div>

                            {/* File Upload */}
                            <div className="form-div">
                                <label>Upload Resume</label>
                                <FileUploader onFileSelect={handleFileSelect} />
                            </div>

                            {/* Submit */}
                            <button
                                className="primary-button"
                                type="submit"
                                disabled={!file}
                            >
                                Analyze Resume
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </main>
    );
};

export default Upload;